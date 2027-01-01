// 시험용: 회원 보기가 읽는 표만 흉내 낸다(PostgREST 의 eq·gte·is·in·ilike, order, limit, offset, count=exact)
export async function rest(db, p, o = {}) {
  const [t, s] = p.replace('/rest/v1/', '').split('?'); if (!['moim_members', 'moim_joins', 'moim_acts', 'moim_blocks'].includes(t)) return null;
  const q = new URLSearchParams(s), w = [], v = [], add = x => { v.push(x); return '$' + v.length; };
  for (const [k, x] of q) { if (['select', 'order', 'limit', 'offset'].includes(k)) continue; const i = x.indexOf('.'), op = x.slice(0, i), y = x.slice(i + 1);
    w.push(op === 'in' ? `${k} = any(${add(y.slice(1, -1).split(','))})` : op === 'is' ? `${k} is ${y === 'false' ? 'false' : 'true'}` : op === 'ilike' ? `${k} ilike ${add(y.replace(/\*/g, '%'))}` : `${k} ${{ eq: '=', gte: '>=' }[op]} ${add(y)}`); }
  const wh = w.length ? ' where ' + w.join(' and ') : '', or = q.get('order') ? ' order by ' + q.get('order').replace(/\./g, ' ') : '';
  const col = t === 'moim_joins' ? "member, (select jsonb_build_object('starts', m.starts, 'hours', m.hours, 'st', m.st) from moim_meets m where m.id = meet) moim_meets" : q.get('select');
  const r = await db.query(`select ${col} from ${t}${wh}${or}${q.get('limit') ? ' limit ' + +q.get('limit') : ''}${q.get('offset') ? ' offset ' + +q.get('offset') : ''}`, v), h = {};
  if ((o.headers || {}).Prefer === 'count=exact') h['Content-Range'] = '0-0/' + (await db.query(`select count(*)::int n from ${t}${wh}`, v)).rows[0].n;
  return new Response(JSON.stringify(r.rows), { status: 200, headers: h });
}
