const C = { ink: '#111114', ac: '#CF3520', sep: 'rgba(60,60,67,.16)', cv: 'cubic-bezier(.32,.72,0,1)' }, W = ['일', '월', '화', '수', '목', '금', '토'];
const API = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) ? location.origin + '/api' : 'https://wkhwhrozpijzpbrizuib.supabase.co/functions/v1/moim-api', AT = LOCAL => LOCAL ? '' : 'forceFunctionRegion=ap-northeast-1', PIN = AT(API.startsWith(location.origin)); /* 자료가 있는 도쿄에서 돌린다 */
const FAR = PIN ? 'https://moim-api.aroundtool.workers.dev' : '';
const KINDS = ['여행', '커피', '독서', '운동', '문화'], BASE = ['여행', '커피', '독서', '문화'], OWN = '직접 입력', TONE = { 여행: '#F6DDA0', 커피: '#E8CDB5', 독서: '#BFDDF5', 운동: '#C6E6CF', 문화: '#E3D3F2' }, PAL = ['#F6DDA0', '#BFDDF5', '#C6E6CF', '#E3D3F2', '#F5CFC4'];
/* 추천 템: 모임에서 바로 쓸모 있는 어라운드툴 화면. 제휴 링크는 두지 않는다 */
const RECS = [{ t: 'K링크 여행 일정', s: '모임에서 들은 곳을 지도와 일정으로', u: 'https://www.aroundtool.com/klink/' }, { t: '여행 MBTI 테스트', s: '처음 만난 자리에서 꺼내기 좋아요', u: 'https://www.aroundtool.com/mbti-travel-test.html' }, { t: '더치페이 계산기', s: '찻값을 사람 수대로 나눠요', u: 'https://www.aroundtool.com/dutch_pay_calculator.html' }];
const KEY = 'moim_auth', SEEN = 'moim_seen', NEXT = 'moim_next';
const ls = (k, v) => { try { if (v === undefined) return JSON.parse(localStorage.getItem(k) || 'null'); v === null ? (localStorage.removeItem(k), k === 'moim_auth' && ['moim_list', 'moim_me'].forEach(x => localStorage.removeItem(x))) : localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} return null; };
const ses = (k, v) => { try { if (v === undefined) return sessionStorage.getItem(k); v === null ? sessionStorage.removeItem(k) : sessionStorage.setItem(k, v); } catch (e) {} return null; };
/* 시간은 언제나 한국 시간 */
const kst = t => new Date((typeof t === 'number' ? t : Date.parse(t)) + 324e5), dayKey = t => kst(t).toISOString().slice(0, 10), pad = n => String(n).padStart(2, '0');
const dOf = k => { const d = new Date(k + 'T00:00:00Z'); return { m: d.getUTCMonth() + 1, d: d.getUTCDate(), w: W[d.getUTCDay()] }; };
const dayT = k => { const x = dOf(k); return `${x.m}월 ${x.d}일 ${x.w}요일`; }, clock = t => { const d = kst(t), h = d.getUTCHours(), m = d.getUTCMinutes(); return `${h < 12 ? '오전' : '오후'} ${h % 12 || 12}시${m ? ' ' + m + '분' : ''}`; };
const span = m => `${clock(m.starts)}부터 ${clock(m.ends).replace(clock(m.starts).slice(0, 3), '')}`;
const ERR = { net: '인터넷 연결을 확인해 주세요', server: '잠시 뒤 다시 눌러 주세요', login: '다시 로그인해 주세요', full: '방금 자리가 찼어요', closed: '모집을 마친 모임이에요', past: '이미 시작한 모임이에요', out: '이 모임에는 참석할 수 없어요', not_found: '모임을 찾을 수 없어요', forbidden: '할 수 없는 일이에요', slow: '잠깐 쉬었다가 다시 해 주세요', already: '이미 가입했어요', reserved: '운영자로 보이는 이름은 쓸 수 없어요', name: '한글, 영문, 숫자로 2자에서 12자까지 적어 주세요',
  kind: '하나를 골라 주세요', title: '제목을 두 글자 이상 적어 주세요', area: '지역을 골라 주세요', own: '종류는 한글, 영문, 숫자로 두 글자 이상 적어 주세요', addr: '만나는 곳을 적어 주세요', date: '날짜와 시간을 골라 주세요', soon: '한 시간 뒤부터 열 수 있어요', far: '넉 달 안의 날짜로 골라 주세요', night: '밤 9시 전에 끝나야 해요', alcohol: '술이 있는 모임은 열 수 없어요', sport: '운동 모임은 준비하고 있어요', seats: '자리는 3명에서 10명까지예요', too_many: '열어 둔 모임이 너무 많아요', ig: '인스타 아이디를 확인해 주세요', came: '모임에 두 번 다녀온 뒤에 신청할 수 있어요', blocked: '지금은 모임을 이용할 수 없어요', self: '내 계정에는 할 수 없어요', host: '모임장은 모임을 취소할 수 있어요' };
const why = r => ERR[r && r.error] || ERR.server;

/* ── 로그인 */
let fresh = null;
function token() {
  const a = ls(KEY); if (!a) return Promise.resolve(null); if (a.expires_at - Date.now() / 1e3 > 90) return Promise.resolve(a.access_token); if (!a.refresh_token) { ls(KEY, null); return Promise.resolve(null); }
  return fresh = fresh || fetch(API + '/auth/refresh?' + PIN, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ refresh_token: a.refresh_token }) }).then(r => (r.status === 401 ? { gone: 1 } : r.json())).catch(() => null).then(j => { fresh = null; if (j && j.gone) ls(KEY, null); if (!j || !j.access_token) return null; ls(KEY, j); return j.access_token; });
}
async function api(path, body) {
  const t = await token(), o = { method: body ? 'POST' : 'GET', headers: {} }; if (t) o.headers.Authorization = 'Bearer ' + t; if (body) { o.headers['Content-Type'] = 'application/json'; o.body = JSON.stringify(body); }
  const one = async u => { const r = await fetch(u, o); if (r.status >= 500) throw 0; return r.json(); }, near = one(API + path + '?' + PIN);
  /* 읽기는 두 서버에 함께 물어 먼저 온 답을 쓴다: 가까운 쪽은 빠르지만 쉬다 깰 때 1초쯤 걸리고, 먼 쪽(Cloudflare)은 늘 깨어 있다 */
  try { return await (body || !FAR || path.endsWith('/talk') ? near.catch(e => { if (body && e === 0) return { error: 'server' }; throw e; }) : Promise.any([near, one(FAR + path)])); } catch (e) { return { error: 'net' }; }
}
function login(p) { const s = S.stack.includes('detail') && S.cur ? S.cur.id : ''; ses(NEXT, s || '-'); location.href = API + '/auth/' + p + '?to=' + encodeURIComponent(location.origin + '/'); }

/* ── 지역: '인천 연수구 송도동'처럼 시·도, 시·군·구, 동네 순서로 적는다 */
const REGS = Object.fromEntries(REG), GUN = {}; REG.forEach(([, a]) => a.forEach(([g]) => { GUN[g] = (GUN[g] || 0) + 1; }));
const reg0 = t => { const [s, g, ...d] = String(t || '').trim().split(/\s+/), a = REGS[s]; if (!a) return { s: '', g: '', d: String(t || '') }; const o = a.some(x => x[0] === g); return { s, g: o ? g : '', d: (o ? d : [g, ...d]).filter(Boolean).join(' ') }; };
const regName = r => !r.s ? '전국' : !r.g ? r.s + ' 전체' : GUN[r.g] > 1 ? r.s + ' ' + r.g : r.g;
const mid = r => { const a = (REGS[r.s] || []).filter(x => !r.g || x[0] === r.g); return a.length ? [a.reduce((t, x) => t + x[1], 0) / a.length, a.reduce((t, x) => t + x[2], 0) / a.length] : null; };
const far = (a, b) => { const x = mid(a), y = mid(b); return x && y ? Math.hypot((x[0] - y[0]) * 111, (x[1] - y[1]) * 89) : 999; };
const same = t => String(t).replace(/\s/g, '').toLowerCase();

/* ── 상태 */
const F0 = () => ({ kind: '여행', own: '', title: '', desc: '', date: '', time: '14:00', reg: reg0(ls('moim_town')).g ? ls('moim_town') : '', area: '', addr: '', fee: '', seats: 6 });
const S = { tab: 'top', meets: null, past: null, fail: false, me: null, day: '', town: reg0(ls('moim_town')).s ? ls('moim_town') : '', look: '', forHost: false, topic: '전체', stack: [], cur: null, rvs: [], ck: {}, sc: {}, drag: 0, dk: '', toast: '', tOn: false, nick: '', draft: '', talks: null, chat: null, tapped: 0, pastN: 5, hk: '', ht: '', ig: '', ap: null, q1: '', rv: '', rvM: null, f: F0(), man: null, adm: null, ask: { t: '', x: '', b: [] } };
let tick = 0; const set = o => { Object.assign(S, o); if (!tick) tick = requestAnimationFrame(() => { tick = 0; paint(view()); }); };
let tm; const say = t => { clearTimeout(tm); set({ toast: t, tOn: true }); tm = setTimeout(() => set({ tOn: false }), 2200); };

/* 창 쌓기: 휴대폰의 뒤로 가기로도 닫힌다 */
const has = k => S.stack.includes(k); let after = null;
function open(k, url) { if (has(k)) return; const st = [...S.stack, k]; history.pushState({ n: st.length }, '', url || location.href); set({ stack: st, drag: 0, dk: '' }); }
function swap(k) { set({ stack: [...S.stack.slice(0, -1), k], drag: 0, dk: '' }); }
function back(n = 1, fn) { after = fn || null; if (!S.stack.length) { const f = after; after = null; f && f(); return; } history.go(-Math.min(n, S.stack.length)); }
const shut = k => { const i = S.stack.indexOf(k); if (i >= 0) back(S.stack.length - i); }, home0 = fn => back(S.stack.length, fn);
addEventListener('popstate', e => { const n = (e.state && e.state.n) || 0; if (n > S.stack.length) { history.go(S.stack.length - n); return; } const st = S.stack.slice(0, n); set({ stack: st, drag: 0, dk: '' }); if (!st.includes('chat')) stopChat(); const f = after; after = null; f && setTimeout(f, 30); });
addEventListener('keydown', e => { if (e.key === 'Escape' && S.stack.length) back(); });
const confirmQ = (t, x, b) => { set({ ask: { t, x, b: b.map(([t2, fn, bad]) => ({ t: t2, bg: bad ? '#FFFFFF' : C.ink, ink: bad ? C.ac : '#FFFFFF', fn })) } }); open('ask'); };

/* ── 불러오기 */
const loadMe = async () => { if (!ls(KEY)) { set({ me: null }); return null; } const r = await api('/me'); if (r.error) { if (r.error === 'login') { ls(KEY, null); set({ me: null }); } return null; } ls('moim_me', r); set({ me: r }); return r; };
let lm = null, lmAt = 0; const loadMeets = () => lm = lm || getMeets().finally(() => { lm = null; lmAt = Date.now(); });
async function getMeets() { const r = await api('/meets'); if (!r.meets) { set({ fail: !S.meets }); return; } const had = S.meets && S.meets.length, f = r.meets.find(m => Date.parse(m.ends) > Date.now()); ls('moim_list', r.meets); set({ meets: r.meets, fail: false, day: (S.day && (had || !f) ? S.day : '') || (f ? dayKey(f.starts) : dayKey(Date.now())) }); }
const refresh = () => Promise.all([getMeets(), loadMe()]);
async function openMeet(m) { set({ cur: m, rvs: null }); if (!has('detail')) open('detail', '/?m=' + m.id); const r = await api('/meets/' + m.id); if (r.meet && S.cur && S.cur.id === m.id) set({ cur: r.meet, rvs: r.reviews }); else if (r.error && !m.title) { say(why(r)); shut('detail'); } }
const sync = async () => { await refresh(); if (S.cur) { const r = await api('/meets/' + S.cur.id); if (r.meet) set({ cur: r.meet, rvs: r.reviews }); } if (S.man) { const r = await api('/meets/' + S.man.id); if (r.meet) set({ man: r.meet }); } };

async function loadPast() { const r = await api('/past'); if (r.past) { ls('moim_past', r); set({ past: r }); } }

/* ── 참석: 가입 → 동의 → 이름 → 약속 */
const member = () => S.me && S.me.member;
function joinGo() {
  if (!ls(KEY)) return open('login'); if (S.me && S.me.blocked) return say(ERR.blocked);
  if (!member() || member().again) { set({ ck: {} }); return open('agree'); }
  set({ ck: { ...S.ck, p1: 0, p2: 0, p3: 0, p4: 0 } }); open('pledge');
}
async function signed() { await loadMe(); const s = ses(NEXT); ses(NEXT, null); if (!S.me) return; if (s && s !== '-') { await openMeet({ id: s }); if (member() && !member().again && S.cur && S.cur.me) return; joinGo(); } else if (!member() || member().again) { set({ ck: {}, tab: 'me' }); if (!S.me.blocked) open('agree'); } else say('다시 만나 반가워요'); }
let busy = false; const once = fn => async (...a) => { if (busy) return; busy = true; try { await fn(...a); } finally { busy = false; } };
const agreeGo = once(async () => { if (member()) { const r = await api('/agree', { terms: true, privacy: true }); if (r.error) return say(why(r)); await loadMe(); back(); return; } set({ nick: '' }); swap('nick'); });
const saveNick = once(async () => {
  const name = S.nick.trim(), was = member(), r = await api(was ? '/name' : '/signup', was ? { name } : { name, age: true, terms: true, privacy: true }); if (r.error) return say(why(r));
  await loadMe(); say(was ? '이름을 바꿨어요' : '모임 가입을 마쳤어요'); if (!was && has('detail')) { set({ ck: {} }); swap('pledge'); } else back();
});
const pledgeGo = once(async () => { const r = await api('/meets/' + S.cur.id + '/join', { pledged: ['dry', 'tell', 'care', ...(S.cur.kind === '운동' ? ['body'] : [])] }); if (r.error) { say(why(r)); shut('pledge'); return sync(); } await sync(); shut('pledge'); say('자리를 맡았어요'); });
const leaveGo = () => confirmQ('참석을 취소할까요?', '취소하면 만나는 곳과 대화를 볼 수 없어요.', [['그대로 갈게요', () => back()], ['참석 취소하기', once(async () => { const r = await api('/meets/' + S.cur.id + '/leave', { ok: 1 }); if (r.error) { say(why(r)); return back(); } await sync(); back(); say('참석을 취소했어요'); }), 1]]);

/* ── 대화 */
let poll = 0; const stopChat = () => { clearInterval(poll); poll = 0; };
const toEnd = () => setTimeout(() => { const e = document.getElementById('talks'); if (e) e.scrollTop = e.scrollHeight; }, 60);
function gotTalk(id, r, end) { if (r.error || !S.chat || S.chat.id !== id) return; const n = S.talks ? S.talks.length : -1; set({ talks: r.talks, chat: { ...S.chat, title: r.title, n: r.n } }); const l = r.talks[r.talks.length - 1]; if (l) ls(SEEN, { ...(ls(SEEN) || {}), [id]: l.i }); if (end || r.talks.length > n) toEnd(); }
async function openChat(m) { set({ chat: { id: m.id, title: m.title, n: m.n }, talks: null, draft: '', tapped: 0 }); open('chat'); const id = m.id; gotTalk(id, await api('/meets/' + id + '/talk'), 1); stopChat(); poll = setInterval(async () => { if (document.hidden || !has('chat')) return; gotTalk(id, await api('/meets/' + id + '/talk')); }, 6000); }
const send = once(async () => { const t = S.draft.trim(); if (!t) return; set({ draft: '' }); const id = S.chat.id, r = await api('/meets/' + id + '/talk', { t }); if (r.error) { say(why(r)); set({ draft: t }); } else gotTalk(id, r, 1); });

/* ── 모임장·운영자 */
async function openMan(m) { set({ man: m }); open('manage'); const r = await api('/meets/' + m.id); if (r.meet) set({ man: r.meet }); }
const run = (body, done) => once(async () => { const r = await api('/meets/' + S.man.id + '/run', body); if (r.error) return say(why(r)); await sync(); say(done); })();
const saveMeet = once(async () => { const f = S.f, r = await api('/meets', { ...f, kind: f.kind === OWN ? f.own.trim() || '-' : f.kind, area: f.reg ? (f.reg + ' ' + f.area.trim()).trim() : '', hours: 2, steps: [] }); if (r.error) return say(why(r)); { const t = reg0(S.town), n = reg0(f.reg); if (t.s && (t.s !== n.s || (t.g && t.g !== n.g))) { ls('moim_town', f.reg); set({ town: f.reg }); } } set({ f: F0(), day: f.date, topic: '전체', tab: 'home' }); await refresh(); home0(() => say('모임을 열었어요')); });
function openReg(host) { const r = reg0(host ? S.f.reg || S.town : S.town); set({ forHost: host, look: r.s || (host ? '서울' : '') }); open('region'); }
async function openAdmin() { open('admin'); const r = await api('/admin'); if (!r.error) set({ adm: r }); }
const adm = (b, t) => once(async () => { const r = await api('/admin', b); if (r.error) return say(why(r)); set({ adm: r }); say(t); })();
const ruleOn = (w, kind) => confirmQ(w.name, '어떻게 할까요?', [['경고 주기', 'warn'], ['30일 정지', 'stop'], ['영구 정지', 'ban'], ['정지 풀기', 'clear']].map(([t, act]) => [t, () => { back(1, () => adm({ act, who: w.id, why: '신고: ' + kind }, t.replace('주기', '줬어요').replace('풀기', '풀었어요').replace(/정지$/, '정지했어요'))); }, act !== 'warn']));

/* ── 화면에 넣을 값 */
function view() {
  const M = S.me && S.me.member, today = dayKey(Date.now()), now = Date.now();
  const rg = (n, cap) => { let s = ''; for (let i = 0; i < n; i++) s += '8 ' + (i < n - 1 ? 2 : cap * 10 + 2 - n * 10) + ' '; return { n, cap, len: cap * 10, dash: n >= cap ? '8 2' : n ? s.trim() : '0 ' + cap * 10, ring: n >= cap - 1 ? C.ac : C.ink }; };
  const vm = m => { const k = m.starts ? dayKey(m.starts) : today, x = dOf(k), a = reg0(m.area), gap = Math.round((Date.parse(k) - Date.parse(today)) / 864e5), wh = m.starts ? (['오늘', '내일', '모레'][gap] || dayT(k)) + ' ' + clock(m.starts) : '', pl = a.g && a.s === reg0(S.town).s ? (a.g + ' ' + a.d).trim() : m.area || ''; return { ...m, reg: a, when: wh, place: pl, ...rg(m.n || 0, m.seats || 6), key: k, d: x.d, w: x.w + '요일', date: dayT(k), day: `${x.m}월 ${x.d}일`, time: m.starts ? span(m) : '', short: m.starts ? pl + ', ' + clock(m.starts) : '', cta: m.mine ? '내가 연 모임' : m.me ? '참석하기로 했어요' : '자세히 보기', open: () => openMeet(m) }; };
  const list = (S.meets || []).filter(m => Date.parse(m.ends) > now).map(vm), town = reg0(S.town), inT = a => !town.s || (a.s === town.s && (!town.g || a.g === town.g)), here = list.filter(m => inT(m.reg)), kindsOn = [...new Map(list.filter(m => !town.s || m.reg.s === town.s || far(town, m.reg) < 40).filter(m => !BASE.includes(m.kind)).map(m => [same(m.kind), m.kind])).values()], topic = [...BASE, ...kindsOn].find(k => same(k) === same(S.topic)) || '전체', isT = m => topic === '전체' || same(m.kind) === same(topic), fit = here.filter(isT),
    /* 고른 지역 밖의 모임은 가까운 순서로. 40km 안에 없으면 '다른 지역'이라고 바꿔 부른다 */
    out = town.s ? list.filter(m => !inT(m.reg) && isT(m)).map(m => ({ ...m, km: far(town, m.reg) })).sort((a, b) => a.km - b.km || Date.parse(a.starts) - Date.parse(b.starts)) : [], close = out.filter(m => m.km < 40), nearA = (close.length ? close : fit.length ? [] : out).slice(0, 5), on = fit.find(m => m.key === S.day), rest = fit.filter(m => m !== on && (m.key >= S.day || !on)).slice(0, 30);
  const opt = (a, cur, fn) => a.map(t => { const o = cur === t; return { t, on: o, bg: o ? C.ink : '#FFFFFF', ink: o ? '#FFFFFF' : C.ink, pick: () => fn(t) }; });
  const ck = k => ({ on: !!S.ck[k], bg: S.ck[k] ? C.ink : '#FFFFFF', bd: S.ck[k] ? C.ink : '#A9A9B0', tog: () => set({ ck: { ...S.ck, [k]: !S.ck[k] } }) }), gate = (ks, fn) => { const o = ks.every(k => S.ck[k]); return { bg: o ? C.ink : '#8E8E95', go: () => (o ? fn() : say('모두 확인해 주세요')) }; };
  const scr = k => ({ show: S.tab === k ? 'block' : 'none', bar: S.sc[k] ? 1 : 0, on: S.tab === k, ink: S.tab === k ? C.ac : '#4A4A50', pill: S.tab === k ? 'rgba(120,120,128,.14)' : 'transparent', go: () => { set({ tab: k }); if (k === 'me' || k === 'talk') loadMe(); }, scroll: e => { const v = e.currentTarget.scrollTop > 26; if (v !== !!S.sc[k]) set({ sc: { ...S.sc, [k]: v } }); } });
  const sheet = k => { const o = has(k), dg = S.dk === k, y = dg ? S.drag : 0; return { cls: 'mv', y: o ? y + 'px' : '104%', v: o ? 'visible' : 'hidden', dim: o ? Math.max(0, 1 - y / 700) : 0, st: dg ? 'none' : `transform .5s ${C.cv}, visibility .5s`, close: () => shut(k),
    down: e => { if (e.target.closest('button')) return; S.y0 = e.clientY; e.currentTarget.setPointerCapture(e.pointerId); set({ dk: k, drag: 0 }); }, move: e => { if (S.dk === k) set({ drag: Math.max(0, e.clientY - S.y0) }); }, up: () => { if (S.dk !== k) return; if (S.drag > 120) { set({ dk: '' }); shut(k); } else set({ dk: '', drag: 0 }); } }; };
  const pushV = k => ({ x: has(k) ? '0%' : '104%', v: has(k) ? 'visible' : 'hidden', open: () => open(k), close: () => shut(k) }), line = i => (i ? C.sep : 'transparent');
  const s = S.cur ? vm(S.cur) : vm({}), ppl = s.people || [], started = s.starts && Date.parse(s.starts) < now, h = s.host || {}, rvs = S.rvs || [], done = m => Date.parse(m.ends) < now;
  const mine = ((S.me && S.me.meets) || []).map(vm), up = mine.filter(m => !done(m)).reverse(), old = mine.filter(done), seen = ls(SEEN) || {}, chats = [...up, ...old.filter(m => now - Date.parse(m.ends) < 14 * 864e5)];
  const g = S.man ? vm(S.man) : vm({}), gp = g.people || [], soon = g.starts && Date.parse(g.starts) > now, bl = S.me && S.me.blocked, ad = S.adm || { applies: [], reports: [] }, f = S.f, sf = o => set({ f: { ...S.f, ...o } }), val = k => e => sf({ [k]: e.target.value });
  let pd = ''; const talks = (S.talks || []).map(x => { const k = dayKey(x.at), nd = k !== pd; pd = k; const kl = /https:\/\/www\.aroundtool\.com\/klink\/[^\s]*/.exec(x.t), t = S.tapped === x.i; return { t: x.t, n: x.n + (x.host ? ', 모임장' : ''), side: x.me ? 'flex-end' : 'flex-start', nameS: x.me ? 'none' : 'block', day: dayT(k), dayS: nd ? 'block' : 'none', bg: x.me ? C.ink : '#E9E9EE', ink: x.me ? '#FFFFFF' : C.ink, r: x.me ? '20px 20px 6px 20px' : '20px 20px 20px 6px', klink: kl ? kl[0] : '', kS: kl ? 'flex' : 'none',
    tap: () => set({ tapped: t ? 0 : x.i }), actS: t ? 'block' : 'none', actT: x.me ? '지우기' : '신고하기', act: once(async () => { const r = await api('/meets/' + S.chat.id + '/talk', x.me ? { erase: x.i } : { flag: x.i }); set({ tapped: 0 }); if (r.error) return say(why(r)); gotTalk(S.chat.id, r); say(x.me ? '지웠어요' : '신고했어요'); }) }; });
  const pst = ((S.past && S.past.past) || []).filter(m => isT(m) && inT(reg0(m.area))).map(m => ({ ...vm(m), rvs: m.rvs }));
  /* 홈: 인기 모임은 실제 참석 수로만 정한다(세 명 넘게 오거나 절반 넘게 찬 모임) */
  const hot = here.length < 5 ? [] : here.filter(m => m.n >= 3 || (m.n > 1 && m.n * 2 >= m.cap)).sort((a, b) => b.n - a.n || b.n / b.cap - a.n / a.cap).slice(0, 3), said = ((S.past && S.past.past) || []).filter(m => (m.rvs || []).length).slice(0, 3).map(m => ({ ...vm(m), rvs: m.rvs, sub: `${vm(m).place}, ${m.n}명이 함께했어요` }));
  const deep = ['detail', 'hostS'].some(has), pushed = ['chat', 'manage', 'rules', 'admin'].some(has), sport = !!S.cur && S.cur.kind === '운동', canHost = !!(M && M.host && !bl);
  return { top: scr('top'), hSoon: fit.length > 0, hm: fit[0] || vm({}), hMore: fit.length > 1, moreL: fit.slice(1, 4).map((x, i) => ({ ...x, line: line(i) })), hasNear: nearA.length > 0, nearT: close.length ? '가까운 동네 모임' : '다른 지역 모임', nearL: nearA.map((x, i) => ({ ...x, line: line(i) })),
    sum: !S.meets ? '동네 사람들과 가볍게 이야기해요' : here.length ? `${regName(town)}에 모임이 ${here.length}개 있어요` : '동네 사람들과 가볍게 이야기해요', noneT: !list.length ? '첫 모임을 준비하고 있어요' : here.length ? `${topic} 모임이 아직 없어요` : `${regName(town)}에는 아직 모임이 없어요`, noneS: nearA.length ? (close.length ? '가까운 동네 모임을 먼저 보여 드릴게요.' : '다른 지역 모임을 먼저 보여 드릴게요.') : '열리면 여기에 보여요.', hHot: hot.length > 0, hotL: hot.map((m, i) => ({ ...m, w: m.w[0], line: line(i) })),
    hSaid: said.length > 0, saidL: said.map((v, i) => ({ ...v, line: line(i) })), recL: RECS.map((r, i) => ({ ...r, line: line(i) })),
    home: scr('home'), pastOn: !!S.past, pastNo: !!S.past && !S.past.past.length, pastHas: pst.length > 0, pastT: S.past && !S.past.total ? '' : S.past ? `지금까지 ${S.past.total}번 모였고 ${S.past.people}명이 다녀갔어요` : '', pastL: pst.slice(0, S.pastN).map((x, i) => ({ ...x, line: line(i), sub: x.n < 2 ? x.place : `${x.place}, ${x.n}명이 함께했어요`, rvs: x.rvs || [] })), pastMore: pst.length > S.pastN, morePast: () => set({ pastN: S.pastN + 10 }), talk: scr('talk'), me: scr('me'), loading: !S.meets && !S.fail, failed: S.fail && !S.meets, reload: () => { set({ fail: false }); refresh(); }, has: !!on, m: on || vm({}), empty: !!S.meets && fit.length > 0 && !on, any: fit.length > 0, none: !!S.meets && !fit.length, hasRest: rest.length > 0, rest: rest.map((x, i) => ({ ...x, w: x.w[0], line: line(i) })), next: () => fit[0] && set({ day: (fit.find(x => x.key >= S.day) || fit[0]).key }),
    days: Array.from({ length: 28 }, (_, i) => { const k = dayKey(now + i * 864e5), x = dOf(k), o = k === S.day, ev = fit.some(z => z.key === k); return { n: x.d, w: i ? x.w : '오늘', on: o, label: dayT(k) + (ev ? ', 모임 있음' : ''), bg: o ? C.ink : 'transparent', ink: o ? '#FFFFFF' : ev ? C.ink : '#6A6A71', dot: ev ? C.ac : 'transparent', pick: () => set({ day: k }) }; }), topics: opt(['전체', ...BASE, ...kindsOn], topic, t => { const a = here.filter(m => t === '전체' || same(m.kind) === same(t)); set({ topic: t, day: (a.find(m => m.key >= S.day) || a[0] || {}).key || S.day }); }),
    townR: canHost ? '68px' : '16px', town: regName(town), townPick: () => openReg(false), region: sheet('region'), regH: S.forHost ? '어디에서 여나요?' : '어디에서 만날까요?',
    sidos: [...(S.forHost ? [] : ['']), ...REG.map(x => x[0])].map(t => { const o = t === S.look; return { t: t || '전국', on: o, bg: o ? '#FFFFFF' : 'transparent', ink: o ? C.ink : '#5F5F66', fw: o ? 700 : 500, pick: () => { set({ look: t }); const e = document.getElementById('gus'); if (e) e.scrollTop = 0; } }; }),
    gus: (() => { const cur = reg0(S.forHost ? f.reg : S.town), cnt = (a, b) => (S.forHost ? 0 : list.filter(m => (!a || m.reg.s === a) && (!b || m.reg.g === b)).length); return (S.look ? [...(S.forHost ? [] : ['']), ...REGS[S.look].map(x => x[0])] : ['']).map(t => { const o = cur.s === S.look && cur.g === t && (!S.forHost || !!f.reg), n = cnt(S.look, t); return { t: t || (S.look ? S.look + ' 전체' : '전국 모두 보기'), on: o, fw: o ? 700 : 500, c: n ? n + '개' : '', pick: () => { const v = (S.look + ' ' + t).trim(); if (S.forHost) sf({ reg: v }); else { ls('moim_town', v || null); const r = reg0(v), a = list.filter(m => !r.s || (m.reg.s === r.s && (!r.g || m.reg.g === r.g))); set({ town: v, day: (a[0] || {}).key || S.day }); } shut('region'); } }; }); })(),
    host: canHost, newMeet: () => open('hostS'), hasTalk: chats.length > 0, noTalk: !chats.length, chats: chats.map((x, i) => ({ ...x, line: line(i), c: TONE[x.kind] || '#E1E1E7', last: x.preview || '먼저 인사해 보세요', dot: x.last && x.last > (seen[x.id] || 0) ? 'block' : 'none', open: () => openChat(x) })),
    guest: !M, user: !!M, blocked: !!bl, blockT: bl ? (bl.until ? dayT(dayKey(bl.until)) + '까지 이용할 수 없어요' : '모임을 이용할 수 없어요') : '', blockW: bl ? '이유: ' + bl.why + '. 다시 살펴 달라고 하려면 7일 안에 aroundtool2026@gmail.com 으로 알려 주세요.' : '', join0: () => (ls(KEY) ? joinGo() : open('login')), name: M ? M.name : '', init: M ? [...M.name][0] : '', count: M ? (M.boss ? '운영자' : M.host ? '모임장' : up.length ? `참석할 모임 ${up.length}개` : '참석할 모임이 없어요') : '',
    ...Object.fromEntries([['host', up.filter(x => x.mine)], ['next', up.filter(x => !x.mine)], ['past', old]].flatMap(([k, a]) => [['has' + k[0].toUpperCase() + k.slice(1), a.length > 0], [k + 'List', a.map((x, i) => ({ ...x, line: line(i), manage: () => openMan(x), rv: x.mine ? '관리' : x.reviewed ? '남겼어요' : '한마디', review: () => { if (x.mine) return openMan(x); set({ rvM: x, q1: '', rv: '' }); open('review'); } }))]])),
    rename: () => { set({ nick: M ? M.name : '' }); open('nick'); }, boss: !!(M && M.boss), plain: !!(M && !M.host), admN: '', openAdmin, apT: S.me && S.me.apply ? '확인 중' : '', openApply: () => { set({ ck: {}, ap: S.me.apply || null }); open('apply'); }, rules: pushV('rules'), terms: () => window.open('/terms.html', '_blank', 'noopener'), privacy: () => window.open('/privacy.html', '_blank', 'noopener'),
    logout: () => { ls(KEY, null); set({ me: null, tab: 'top' }); loadMeets(); say('로그아웃했어요'); }, quit: () => confirmQ('모임에서 탈퇴할까요?', '참석 기록과 대화, 연 모임이 모두 지워져요. 어라운드툴에는 영향이 없어요.', [['계속 이용할게요', () => back()], ['탈퇴하기', once(async () => { const r = await api('/quit', { confirm: true }); if (r.error) return say(why(r)); ls(KEY, null); ls(SEEN, null); set({ me: null, tab: 'home' }); await loadMeets(); home0(() => say('모임에서 탈퇴했어요')); }), 1]]),
    chat: pushV('chat'), ct: { title: S.chat ? S.chat.title : '', sub: S.chat ? `${S.chat.n}명` : '', list: talks, empty: !!S.talks && !S.talks.length }, draft: S.draft, type: e => set({ draft: e.target.value }), send, sendBg: S.draft.trim() ? C.ink : '#A6A6AD', askHelp: () => { set({ hk: '', ht: '' }); open('help'); },
    detail: sheet('detail'), s: { ...s, desc: s.desc || '', where: s.addr || (s.ends && done(s) ? '참석한 사람만 보여요' : '참석하면 보여요'), fee: s.fee || '없어요', hn: h.name || '', hi: [...(h.name || ' ')][0], held: h.held ? `모임을 ${h.held}번 열었어요` : '첫 모임을 준비하고 있어요', checked: !!h.checked, ig: h.ig ? `인스타 @${h.ig} 확인했어요` : '인스타 계정을 확인한 모임장이에요', hasSteps: !!(s.steps && s.steps.length), steps: (s.steps || []).map((t, i) => ({ t, line: line(i) })), hasPpl: ppl.length > 0, ppl: ppl.map(x => x.name + (x.me ? ' (나)' : '')).join(', '), noRv: !rvs.length, rvs: rvs.map((r, i) => ({ who: `${r.name}, ${r.title}`, t: r.t || r.mark, line: line(i) })),
      can: !!s.id && !s.me && s.st === 'on' && s.n < s.cap && !started, in: !!s.me && !s.mine && !started, own: !!s.id && !!s.mine || (!!s.me && !!started), shut: !!s.id && !s.me && (s.st !== 'on' || s.n >= s.cap || !!started), shutT: s.ends && done(s) ? '끝난 모임이에요' : started ? '이미 시작했어요' : s.st === 'on' ? '자리가 찼어요' : '모집을 마쳤어요' },
    joinGo, leaveGo, ownGo: () => (s.mine ? home0(() => openMan(S.cur)) : (set({ hk: '', ht: '', chat: { id: s.id, title: s.title, n: s.n } }), open('help'))), hello: () => { const c = S.cur; home0(() => { set({ tab: 'talk' }); openChat(c); }); }, share: async () => { const u = location.origin + '/?m=' + s.id; try { if (navigator.share) await navigator.share({ title: s.title, url: u }); else { await navigator.clipboard.writeText(u); say('주소를 복사했어요'); } } catch (e) {} },
    login: sheet('login'), kakao: () => login('kakao'), google: () => login('google'), agree: sheet('agree'), agT: M ? '약관이 바뀌었어요' : '가입 전에 확인해 주세요', nick: sheet('nick'), nickV: S.nick, typeNick: e => set({ nick: e.target.value }), saveNick, pledge: sheet('pledge'), sport,
    ...Object.fromEntries(['a1', 'a2', 'a3', 'p1', 'p2', 'p3', 'p4', 'h1'].map(k => [k, ck(k)])), agreeB: gate(['a1', 'a2', 'a3'], agreeGo), pledgeB: gate(['p1', 'p2', 'p3', ...(sport ? ['p4'] : [])], pledgeGo),
    help: sheet('help'), hk: opt(['다쳤어요', '술을 권해요', '불쾌한 말과 행동', '영업이나 종교', '다른 일'], S.hk, t => set({ hk: t })), ht: S.ht, typeHt: e => set({ ht: e.target.value }), sendHelp: once(async () => { if (!S.hk) return say('무슨 일인지 골라 주세요'); const r = await api('/report', { id: S.chat && S.chat.id, kind: S.hk, t: S.ht }); if (r.error) return say(why(r)); back(1, () => say('운영자에게 알렸어요')); }),
    apply: sheet('apply'), apNew: !S.ap, apSent: !!S.ap, apCode: S.ap ? S.ap.code : '', apIg: S.ap ? S.ap.ig : '', ig: S.ig, typeIg: e => set({ ig: e.target.value }), applyB: gate(['h1'], once(async () => { const r = await api('/apply', { ig: S.ig, rules: true }); if (r.error) return say(why(r)); set({ ap: { code: r.code, ig: S.ig.trim().replace(/^@/, '') } }); loadMe(); })),
    hostS: sheet('hostS'), fk: opt([...BASE, OWN], f.kind, t => { sf({ kind: t }); if (t === OWN) setTimeout(() => { const e = document.getElementById('ho'); if (e) e.focus(); }, 60); }), own: f.kind === OWN, ownN: f.own.length, f: { ...f, setTitle: val('title'), setDesc: val('desc'), setDate: val('date'), setTime: val('time'), setArea: val('area'), setOwn: val('own'), regT: f.reg || '눌러서 고르기', regInk: f.reg ? C.ink : '#75757C', pickReg: () => openReg(true), setAddr: val('addr'), setFee: val('fee'), inc: () => sf({ seats: Math.min(10, f.seats + 1) }), dec: () => sf({ seats: Math.max(3, f.seats - 1) }), save: saveMeet },
    manage: pushV('manage'), g: { ...g, soon: !!soon }, recr: g.st === 'on', swBg: g.st === 'on' ? '#2E9E57' : '#C4C4CB', swX: g.st === 'on' ? '22px' : '2px', togRecr: () => run({ do: g.st === 'on' ? 'closed' : 'on' }, g.st === 'on' ? '모집을 마쳤어요' : '다시 모집해요'), manChat: () => openChat(S.man), manNote: soon ? '내보낸 회원은 이 모임에 다시 참석할 수 없어요.' : '말없이 오지 않은 사람에게는 경고가 한 번 쌓여요.',
    ppl: gp.map((x, i) => ({ n: x.name + (x.me ? ' (나)' : ''), i: [...x.name][0], c: PAL[i % 5], line: line(i), show: x.host || (!soon && Date.parse(g.ends) > now) ? 'none' : 'block', actT: soon ? '내보내기' : x.absent ? '안 왔어요 ✓' : '안 왔어요', act: () => { if (x.absent) return; confirmQ(soon ? `${x.name}님을 내보낼까요?` : `${x.name}님이 오지 않았나요?`, soon ? '이 모임에는 다시 참석할 수 없어요.' : '경고가 한 번 쌓이고, 두 번이면 30일 동안 이용할 수 없어요.', [['그만두기', () => back()], [soon ? '내보내기' : '오지 않았어요', () => back(1, () => run({ do: soon ? 'out' : 'absent', who: x.id }, soon ? '내보냈어요' : '기록했어요')), 1]]); } })),
    cancelMeet: () => confirmQ('모임을 취소할까요?', '참석하기로 한 사람들에게 대화로 먼저 알려 주세요.', [['그대로 열게요', () => back()], ['모임 취소하기', once(async () => { const r = await api('/meets/' + S.man.id + '/run', { do: 'off' }); if (r.error) return say(why(r)); await refresh(); home0(() => say('모임을 취소했어요')); }), 1]]),
    admin: pushV('admin'), noAp: !ad.applies.length, noRep: !ad.reports.length, aps: ad.applies.map(x => ({ ...x, ok: () => adm({ apply: x.id, ok: true }, '모임장으로 확인했어요'), no: () => adm({ apply: x.id, ok: false }, '신청을 돌려보냈어요') })), reps: ad.reports.map(x => ({ ...x, t: x.t || '적은 내용이 없어요', info: [x.title, x.by && x.by + '님이 신고', dayT(dayKey(x.at))].filter(Boolean).join(', '), people: x.people.map(p => ({ name: p.name, act: () => ruleOn(p, x.kind) })), done: () => adm({ done: x.id }, '확인을 끝냈어요') })),
    review: sheet('review'), rvT: S.rvM ? S.rvM.title : '', q1: opt(['좋았어요', '보통이에요', '아쉬워요'], S.q1, t => set({ q1: t })), rv: S.rv, rvN: S.rv.length, typeRv: e => set({ rv: e.target.value }), sendRv: once(async () => { if (!S.q1) return say('하나를 골라 주세요'); const r = await api('/meets/' + S.rvM.id + '/review', { mark: S.q1, t: S.rv }); if (r.error) return say(why(r)); await loadMe(); loadPast(); back(1, () => say('한마디를 남겼어요')); }),
    ask: sheet('ask'), q: S.ask, back: deep ? 'scale(.925) translateY(10px)' : 'none', br: deep ? '34px' : '0px', under: pushed ? 'translateX(-28%)' : 'none', toast: S.toast, to: S.tOn ? 1 : 0, ty: S.tOn ? '0px' : '-24px', ts: S.tOn ? 1 : .86 };
}
/* ── 시작 */
(async () => {
  const h = new URLSearchParams(location.hash.slice(1)), id = new URLSearchParams(location.search).get('m'), t = h.get('access_token');
  if (t) ls(KEY, null); if (t) ls(KEY, { access_token: t, refresh_token: h.get('refresh_token'), expires_at: +h.get('expires_at') || Date.now() / 1e3 + 3000 });
  history.replaceState({ n: 0 }, '', '/');
  /* 지난번에 본 목록을 먼저 보여 주고, 새 목록이 오면 바꾼다 */
  const kept = ls('moim_list'), old = (kept || []).filter(m => m && Date.parse(m.ends) > Date.now()); if (kept) { S.meets = old; S.day = old.length ? dayKey(old[0].starts) : dayKey(Date.now()); } if (ls(KEY) && ls('moim_me')) S.me = ls('moim_me');
  S.past = ls('moim_past'); paint(view()); loadMeets(); loadPast();
  if (t) await signed(); else { await loadMe(); if (h.get('error')) say('가입을 마치지 못했어요'); if (id && /^[A-Za-z0-9]{8}$/.test(id)) openMeet({ id }); }
  document.addEventListener('visibilitychange', () => { if (!document.hidden && Date.now() - lmAt > 2e4 && !lm) refresh(); });
  const app = document.getElementById('app'); app.addEventListener('scroll', () => { app.scrollTop = 0; });
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('/sw.js').catch(() => {});
})();
