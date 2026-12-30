// Supabase 안에서 도는 모임 서버. 동작은 ../src/index.js 하나로 같고, 여기서는 주소와 비밀값만 맞춘다.
// app.js(= src/index.js)와 salt.ts 는 배포할 때 만들어진다
import app from './app.js';
import { SALT } from './salt.ts';
const keys = JSON.parse(Deno.env.get('SUPABASE_SECRET_KEYS') || '{}');
const env = { SUPABASE_URL: Deno.env.get('SUPABASE_URL')!, SUPABASE_SECRET_KEY: keys.default || Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, MOIM_SALT: SALT, SPORT: 'off' };
Deno.serve((req: Request) => {
  const u = new URL(req.url); u.pathname = u.pathname.replace(/^\/(functions\/v1\/)?moim-api/, '') || '/';
  return app.fetch(new Request(u, req), env);
});
