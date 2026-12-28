/**
 * Ms. Mack's Econ Power Lab: class gradebook, saved progress and weekly Smackdown leaderboard.
 *
 * SETUP (one time, about 5 minutes):
 *  1. Make a new Google Sheet. Click Extensions > Apps Script. Delete what's there and paste this whole file. Save.
 *  2. Optional: list your class codes in CLASS_CODES below, e.g. ['P1','P2','P5'].
 *  3. Deploy > New deployment > type "Web app". Execute as: Me. Who has access: Anyone. Deploy, and allow the permissions.
 *  4. Copy the Web app URL and give it to Claude (or paste it into sheetUrl in index.html's SETTINGS).
 * If you change this script later: Deploy > Manage deployments > edit (pencil) > Version: New version > Deploy (the URL stays the same).
 *
 * TABS it creates and fills:
 *  Gradebook   one row per student, best % for every activity they have finished (sort/filter freely)
 *  Results     every finished activity: time, student, class, course, unit, activity, score, points, topics missed
 *  Students    sign-ins, last seen, a reset-PIN column you can clear, and each student's Do Now avatar
 *  Progress    each student's saved progress (used to sync devices; don't edit)
 *  Scores      Smackdown leaderboard entries
 *  Lessons BLOCK 2 (one tab per class)  who opened each interactive lesson, and a ✓ for every exercise they tried
 *  Lesson Key  what each exercise number means, lesson by lesson
 *  DoNow       one row per student per Daily Do Now (points feed the Do Now leaderboard)
 *  Tab switches  one row every time a student leaves the Do Now tab (sort by Student to see who switches most)
 * To remove a student or a bad nickname, delete their row(s).
 */
const CLASS_CODES = ['BLOCK 2','BLOCK 4','BLOCK 5','BLOCK 7','CLASS 1'];          // e.g. ['P1','P2','P5']; empty = accept any short class code
const MAX_SCORE = 20000;
const BAD = /(fuck|shit|bitch|cunt|porn|nigg|faggot|slut|whore|penis|vagina|nazi|hitler|asshole|dumbass)/i;

function tab_(name, header) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(name);
  if (!sh) { sh = ss.insertSheet(name); sh.appendRow(header); sh.setFrozenRows(1); sh.getRange(1, 1, 1, header.length).setFontWeight('bold'); }
  return sh;
}
const week_ = () => Utilities.formatDate(new Date(), Session.getScriptTimeZone(), "YYYY-'W'ww");
const json_ = o => ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
const cls_ = c => String(c || '').trim().toUpperCase();
const name_ = n => String(n || '').trim().replace(/\s+/g, ' ').slice(0, 40);
function okClass_(c) { return /^[A-Z0-9 \-]{1,10}$/.test(c) && (!CLASS_CODES.length || CLASS_CODES.indexOf(c) >= 0); }
function okName_(n) { return /^\p{L}[\p{L} .'\-]{1,39}$/u.test(n); }
// text from a browser: no line breaks, no leading = + - @ (which a sheet could run as a formula), limited length
const clean_ = (v, max) => String(v == null ? '' : v).replace(/[\r\n\t]/g, ' ').replace(/^[\s=+\-@]+/, '').slice(0, max);
function key_(c, n) { return c + '|' + n.toLowerCase(); }

/* Students tab: Class | Name | PIN hash | First seen | Last seen */
function student_(c, n, pinHash, create) {
  const sh = tab_('Students', ['Class', 'Name', 'PIN (hashed, clear it to let the student pick a new PIN)', 'First seen', 'Last seen']);
  const rows = sh.getDataRange().getValues();
  for (let i = 1; i < rows.length; i++) if (key_(rows[i][0], String(rows[i][1])) === key_(c, n)) {
    const stored = String(rows[i][2] || '');
    if (stored && stored !== pinHash) return { error: 'pin' };
    if (!stored) sh.getRange(i + 1, 3).setValue(pinHash);
    sh.getRange(i + 1, 5).setValue(new Date());
    return { row: i + 1, name: rows[i][1] };
  }
  if (!create) return { error: 'missing' };
  sh.appendRow([c, n, pinHash, new Date(), new Date()]);
  return { row: sh.getLastRow(), name: n, created: true };
}

function doGet(e) {
  const p = e.parameter || {};
  if (p.action === 'top') return json_(top_(p));
  if (p.action === 'dntop') return json_(dntop_(p));
  return json_({ ok: true, hello: 'Econ Power Lab sheet', classes: CLASS_CODES });
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    const d = JSON.parse(e.postData.contents);
    if (d.action === 'dnrank') return json_(dnrank_(d));   // only reads, so it doesn't make other students wait
    lock.waitLock(25000);
    if (d.action === 'submit') return json_(submit_(d));
    const c = cls_(d.cls), n = name_(d.name), pin = String(d.pin || '');
    if (!okClass_(c)) return json_({ ok: false, error: 'class' });
    if (!okName_(n)) return json_({ ok: false, error: 'name' });
    if (!/^[a-f0-9]{64}$/.test(pin)) return json_({ ok: false, error: 'pin' });
    const st = student_(c, n, pin, d.action === 'signin');
    if (st.error) return json_({ ok: false, error: st.error });
    if (d.action === 'signin') return json_({ ok: true, name: st.name, created: !!st.created, progress: loadProgress_(c, n) });
    if (d.action === 'save') { saveProgress_(c, n, d.data); return json_({ ok: true }); }
    if (d.action === 'result') { result_(c, st.name, d); return json_({ ok: true }); }
    if (d.action === 'lesson') { lesson_(c, st.name, d); return json_({ ok: true }); }
    if (d.action === 'donow') return json_(donow_(c, st.name, d));
    if (d.action === 'leave') return json_(leave_(c, st.name, d));
    if (d.action === 'avatar') return json_(avatar_(c, st, d));
    return json_({ ok: false, error: 'action' });
  } catch (err) { return json_({ ok: false, error: String(err) }); }
  finally { try { lock.releaseLock(); } catch (e2) {} }
}

/* Progress tab: Class | Name | Saved at | JSON (split across cells if long) */
function loadProgress_(c, n) {
  const sh = tab_('Progress', ['Class', 'Name', 'Saved at', 'Data']);
  const rows = sh.getDataRange().getValues();
  for (let i = 1; i < rows.length; i++) if (key_(rows[i][0], String(rows[i][1])) === key_(c, n)) return rows[i].slice(3).join('') || null;
  return null;
}
function saveProgress_(c, n, data) {
  data = String(data || ''); if (data.length > 400000) throw new Error('too big');
  const parts = []; for (let i = 0; i < data.length; i += 45000) parts.push(data.slice(i, i + 45000));
  const sh = tab_('Progress', ['Class', 'Name', 'Saved at', 'Data']);
  const rows = sh.getDataRange().getValues(); let r = 0;
  for (let i = 1; i < rows.length; i++) if (key_(rows[i][0], String(rows[i][1])) === key_(c, n)) { r = i + 1; break; }
  if (!r) { sh.appendRow([c, n, new Date()]); r = sh.getLastRow(); }
  const width = Math.max(sh.getLastColumn() - 3, parts.length);
  const vals = [c, n, new Date()].concat(parts); while (vals.length < width + 3) vals.push('');
  sh.getRange(r, 1, 1, vals.length).setValues([vals]);
}

/* Results + Gradebook */
function result_(c, n, d) {
  const score = Math.max(0, Math.min(100, Math.round(Number(d.pct) || 0)));
  const label = clean_(d.title || d.id, 80);
  tab_('Results', ['Time', 'Class', 'Student', 'Course', 'Unit', 'Activity', 'Type', 'Score %', 'Points', 'Out of', 'Topics missed', 'Minutes'])
    .appendRow([new Date(), c, n, clean_(d.course, 20), clean_(d.unit, 20), label, clean_(d.kind, 20), score, Number(d.points) || '', Number(d.total) || '', clean_(d.missed, 300), Number(d.minutes) || '']);
  const gb = tab_('Gradebook', ['Class', 'Student', 'Last active', 'Activities finished']);
  const head = gb.getRange(1, 1, 1, gb.getLastColumn()).getValues()[0];
  const colName = (d.course ? (d.course === 'micro' ? 'Micro ' : 'Macro ') : '') + label;
  let col = head.indexOf(colName) + 1;
  if (!col) { col = head.length + 1; gb.getRange(1, col).setValue(colName).setFontWeight('bold'); }
  const rows = gb.getDataRange().getValues(); let r = 0;
  for (let i = 1; i < rows.length; i++) if (key_(rows[i][0], String(rows[i][1])) === key_(c, n)) { r = i + 1; break; }
  if (!r) { gb.appendRow([c, n, new Date(), 0]); r = gb.getLastRow(); }
  const cell = gb.getRange(r, col); const prev = Number(cell.getValue());
  if (cell.getValue() === '' ) gb.getRange(r, 4).setValue((Number(gb.getRange(r, 4).getValue()) || 0) + 1);
  if (cell.getValue() === '' || score > prev) cell.setValue(score);
  gb.getRange(r, 3).setValue(new Date());
}

/* Smackdown leaderboard */
function submit_(d) {
  const nick = String(d.nick || '').trim(), cls = cls_(d.cls), score = Math.round(Number(d.score));
  if (!/^[A-Za-z0-9 _.\-]{2,16}$/.test(nick) || BAD.test(nick.replace(/[^a-z]/gi, ''))) return { ok: false, error: 'nickname' };
  if (!okClass_(cls)) return { ok: false, error: 'class' };
  if (!(score > 0 && score <= MAX_SCORE)) return { ok: false, error: 'score' };
  tab_('Scores', ['Time', 'Week', 'Course', 'Class', 'Nickname', 'Score', 'Right', 'Answered'])
    .appendRow([new Date(), week_(), d.course === 'macro' ? 'macro' : 'micro', cls, nick, score, Number(d.right) || 0, Number(d.answered) || 0]);
  return { ok: true };
}
function top_(p) {
  const course = p.course === 'macro' ? 'macro' : 'micro', cls = cls_(p.cls || 'ALL'), wk = week_();
  const rows = tab_('Scores', ['Time', 'Week', 'Course', 'Class', 'Nickname', 'Score', 'Right', 'Answered']).getDataRange().getValues().slice(1)
    .filter(r => r[1] === wk && r[2] === course && (cls === 'ALL' || r[3] === cls));
  const best = {};
  rows.forEach(r => { const k = r[3] + '|' + r[4]; if (!best[k] || r[5] > best[k].score) best[k] = { nick: r[4], cls: r[3], score: r[5] }; });
  return { ok: true, week: wk, rows: Object.values(best).sort((a, b) => b.score - a.score).slice(0, 20) };
}

/* Interactive lessons. One tab per class: Student | Lesson | Opened | Ex 1 | Ex 2 | …
   A ✓ means the student interacted with (checked an answer on) that exercise. Ticks are never removed.
   The Lesson Key tab lists what each exercise number is for every lesson. */
function lesson_(c, n, d) {
  const id = String(d.lesson || '');
  if (!/^(micro|macro)-\d\.\d{1,2}$/.test(id)) throw new Error('lesson');
  const title = String(d.title || id).replace(/[\r\n\t]/g, ' ').replace(/^[=+\-@]+/, '').slice(0, 80);
  const ex = (Array.isArray(d.ex) ? d.ex : []).slice(0, 60).map(v => v ? 1 : 0);
  const names = (Array.isArray(d.names) ? d.names : []).slice(0, 60).map(x => String(x).replace(/[\r\n\t]/g, ' ').replace(/^[=+\-@]+/, '').slice(0, 80));
  const sh = tab_('Lessons ' + c, ['Student', 'Lesson', 'Opened']);
  const need = 3 + Math.max(ex.length, names.length);
  let width = sh.getLastColumn();
  if (width < need) {
    const hdr = []; for (let i = width + 1; i <= need; i++) hdr.push('Ex ' + (i - 3));
    sh.getRange(1, width + 1, 1, hdr.length).setValues([hdr]).setFontWeight('bold'); width = need;
  }
  const rows = sh.getDataRange().getValues(); let r = 0;
  for (let i = 1; i < rows.length; i++) if (String(rows[i][0]).toLowerCase() === n.toLowerCase() && String(rows[i][1]) === title) { r = i + 1; break; }
  if (!r) { sh.appendRow([n, title, new Date()]); r = sh.getLastRow(); }
  if (ex.length) {
    const cur = sh.getRange(r, 4, 1, ex.length).getValues()[0];
    const next = cur.map((v, i) => (ex[i] || v === '✓') ? '✓' : v);
    if (next.join('|') !== cur.join('|')) sh.getRange(r, 4, 1, ex.length).setValues([next]);
  }
  if (names.length) {
    const key = tab_('Lesson Key', ['Lesson', 'Exercise', 'What it is']);
    const have = key.getDataRange().getValues().some(row => String(row[0]) === title);
    if (!have) key.getRange(key.getLastRow() + 1, 1, names.length, 3).setValues(names.map((x, i) => [title, 'Ex ' + (i + 1), x]));
  }
}

/* Daily Do Now: one row per student per day (the first finish counts), season leaderboard + block (team) totals */
const DN_HEAD = ['Time', 'Date', 'Class', 'Student', 'Nickname', 'Game', 'Points', 'Right', 'Questions', 'Late', 'Tab switches'];
const SW_HEAD = ['Time', 'Do Now', 'Class', 'Student', 'Seconds away'];
const dnDate_ = v => v instanceof Date ? Utilities.formatDate(v, Session.getScriptTimeZone(), 'yyyy-MM-dd') : String(v).replace(/^'/, '');
function donow_(c, n, d) {
  const date = String(d.date || ''); if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return { ok: false, error: 'date' };
  if (date > Utilities.formatDate(new Date(Date.now() + 864e5), Session.getScriptTimeZone(), 'yyyy-MM-dd')) return { ok: false, error: 'date' };   // not open yet
  const pts = Math.max(0, Math.min(240, Math.round(Number(d.pts) || 0)));
  let nick = String(d.nick || '').trim(); if (!/^[A-Za-z0-9 _.\-]{2,16}$/.test(nick) || BAD.test(nick.replace(/[^a-z]/gi, ''))) nick = '';
  const sh = tab_('DoNow', DN_HEAD); const rows = sh.getDataRange().getValues();
  // the first finish counts, so a second device or a later make-up can't change a place
  if (rows.slice(1).some(r => dnDate_(r[1]) === date && key_(r[2], String(r[3])) === key_(c, n))) return { ok: true, kept: true };
  sh.appendRow([new Date(), "'" + date, c, n, nick, clean_(d.game, 20), pts, Number(d.right) || 0, Number(d.n) || 0, d.late ? 'yes' : '', Number(d.leaves) || 0]);
  CacheService.getScriptCache().removeAll(['ALL', c].reduce((a, k) => a.concat('dntop|' + k + '|', 'dntop|' + k + '|' + date), []));
  return { ok: true };
}
function leave_(c, n, d) {
  const secs = Math.max(1, Math.min(7200, Math.round(Number(d.secs) || 1)));
  tab_('Tab switches', SW_HEAD).appendRow([new Date(), "'" + String(d.date || '').slice(0, 10), c, n, secs]);
  return { ok: true };
}
/* Prizes. For every Do Now this student finished on time: their place in their own class (c) and in all classes combined (a).
   0 means outside the top 10. Ties share a place. Make-ups never count. Only the student's own places are sent back. */
const DN_TOP = 10;
function dnrank_(d) {
  const c = cls_(d.cls), n = name_(d.name);
  const me = tab_('Students', ['Class', 'Name', 'PIN (hashed, clear it to let the student pick a new PIN)', 'First seen', 'Last seen']).getDataRange().getValues().slice(1).filter(r => key_(r[0], String(r[1])) === key_(c, n))[0];
  if (!me || !me[2] || String(me[2]) !== String(d.pin || '')) return { ok: false, error: 'pin' };
  return { ok: true, ranks: dnranks_(c, n) };
}
function dnranks_(c, n) {
  const me = key_(c, n), days = {}, out = {};
  tab_('DoNow', DN_HEAD).getDataRange().getValues().slice(1).forEach(r => {
    if (r[9] === 'yes' || !(Number(r[6]) > 0)) return;
    const d = dnDate_(r[1]); (days[d] = days[d] || []).push({ k: key_(r[2], String(r[3])), cls: r[2], pts: Number(r[6]) });
  });
  Object.keys(days).forEach(d => {
    const mine = days[d].filter(x => x.k === me)[0]; if (!mine) return;
    const above = days[d].filter(x => x.pts > mine.pts);
    const inClass = above.filter(x => x.cls === mine.cls).length + 1, all = above.length + 1;
    out[d] = { c: inClass <= DN_TOP ? inClass : 0, a: all <= DN_TOP ? all : 0 };
  });
  return out;
}
/* Avatars. Saved as "animal:skin" in an Avatar column on the Students tab. The skin is the date of the Do Now that was won,
   or "star" for Econ Star, so the script can check that the student really earned it. */
function avatarCol_(sh) {
  const head = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0]; let col = head.indexOf('Avatar') + 1;
  if (!col) { col = Math.max(6, head.length + 1); sh.getRange(1, col).setValue('Avatar').setFontWeight('bold'); }
  return col;
}
function avatar_(c, st, d) {
  const m = /^([a-z]{2,12}):(star|\d{4}-\d{2}-\d{2})?$/.exec(String(d.av || '')); if (!m) return { ok: false, error: 'avatar' };
  let skin = m[2] || '';
  if (skin) {
    const ranks = dnranks_(c, st.name);
    const won = skin === 'star' ? Object.keys(ranks).some(k => ranks[k].a) : !!(ranks[skin] && ranks[skin].c);
    if (!won) skin = '';
  }
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Students');
  sh.getRange(st.row, avatarCol_(sh)).setValue(m[1] + ':' + skin);
  return { ok: true, av: m[1] + ':' + skin };
}
function avatars_() {
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Students'), out = {}; if (!sh) return out;
  const rows = sh.getDataRange().getValues(), col = rows[0].indexOf('Avatar'); if (col < 0) return out;
  rows.slice(1).forEach(r => { if (r[col]) out[key_(r[0], String(r[1]))] = String(r[col]); });
  return out;
}
/* Leaderboard. With date=yyyy-mm-dd: that one Do Now, on-time scores only (the list that decides the skins). Without it: season totals. */
function dntop_(p) {
  // the same list is kept for 30 seconds, so a whole class opening the page doesn't reread the sheet every time
  const cache = CacheService.getScriptCache(), k = 'dntop|' + cls_(p.cls || 'ALL').slice(0, 10) + '|' + (/^\d{4}-\d{2}-\d{2}$/.test(p.date || '') ? p.date : '');
  const hit = cache.get(k); if (hit) return JSON.parse(hit);
  const out = dntopRead_(p); try { cache.put(k, JSON.stringify(out), 30); } catch (e) {} return out;
}
function dntopRead_(p) {
  const date = /^\d{4}-\d{2}-\d{2}$/.test(p.date || '') ? p.date : '';
  const cls = cls_(p.cls || 'ALL'); let rows = tab_('DoNow', DN_HEAD).getDataRange().getValues().slice(1);
  if (date) rows = rows.filter(r => dnDate_(r[1]) === date && r[9] !== 'yes');
  const kids = {}, teams = {};
  rows.forEach(r => { const k = key_(r[2], String(r[3])); const parts = String(r[3]).split(' ');
    const who = kids[k] = kids[k] || { cls: r[2], nick: r[4] || (parts[0] + (parts[1] ? ' ' + parts[1][0] + '.' : '')), pts: 0, days: 0 };
    if (r[4]) who.nick = r[4]; who.pts += Number(r[6]) || 0; who.days++; });
  const tz = Session.getScriptTimeZone(), today = Utilities.formatDate(new Date(), tz, 'yyyy-MM-dd'), sw = {};
  tab_('Tab switches', SW_HEAD).getDataRange().getValues().slice(1).forEach(r => { const k = key_(r[2], String(r[3])); const parts = String(r[3]).split(' ');
    const x = sw[k] = sw[k] || { cls: r[2], nick: (kids[k] && kids[k].nick) || (parts[0] + (parts[1] ? ' ' + parts[1][0] + '.' : '')), n: 0, secs: 0, today: 0 };
    x.n++; x.secs += Number(r[4]) || 0; if (r[0] instanceof Date && Utilities.formatDate(r[0], tz, 'yyyy-MM-dd') === today) x.today++; });
  const avs = avatars_(); Object.keys(kids).forEach(k => { kids[k].av = avs[k] || ''; });
  Object.values(kids).forEach(k => { const t = teams[k.cls] = teams[k.cls] || { cls: k.cls, pts: 0, n: 0 }; t.pts += k.pts; t.n++; });
  return { ok: true, date: date, rows: Object.values(kids).filter(k => cls === 'ALL' || k.cls === cls).sort((a, b) => b.pts - a.pts).slice(0, 25),
    switches: Object.values(sw).sort((a, b) => b.n - a.n).slice(0, 60),
    teams: Object.values(teams).map(t => ({ cls: t.cls, pts: t.pts, avg: Math.round(t.pts / t.n) })).sort((a, b) => b.avg - a.avg) };
}
