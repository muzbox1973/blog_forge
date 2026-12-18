import {db} from './local.mjs'
import worker from './worker.mjs'
import assert from 'node:assert/strict'
const e={DB:db(),ADMIN_KEY:crypto.randomUUID()},origin='https://test.invalid'
let cookie=''
const get=async p=>worker.fetch(new Request(origin+p),e)
const api=async (p,b={},o=origin,h={},env=e)=>worker.fetch(new Request(origin+'/api/'+p,{method:'POST',headers:{origin:o,cookie,'content-type':'application/json',...h},body:JSON.stringify(b)}),env)
new Function(await (await get('/admin.js')).text())
assert.equal((await api('state')).status,401)
assert.equal((await api('login',{key:'bad'})).status,401)
cookie=(await api('login',{key:e.ADMIN_KEY})).headers.get('set-cookie').split(';')[0]
assert.equal((await api('state',{},'https://evil.invalid')).status,403)
assert.equal((await api('site',{name:'한글',about:'intro',theme:'ink'})).status,200)
let p={id:crypto.randomUUID(),slug:'hello',title:'안녕',body:'## hello\n<script>alert(1)</script>',desc:'test'}
assert.equal((await api('save',p)).status,200)
assert.equal((await get('/p/hello')).status,404)
assert(!(await (await get('/sitemap.xml')).text()).includes('hello'))
p.live=true
assert.equal((await api('save',p)).status,200)
assert.equal((await api('save',{...p,id:crypto.randomUUID()})).status,409)
assert((await (await get('/p/hello')).text()).includes('&lt;script&gt;'))
assert((await (await get('/sitemap.xml')).text()).includes('/p/hello'))
const backup=await (await api('state')).json()
assert.equal((await api('remove',p)).status,200)
assert.equal((await get('/p/hello')).status,404)
assert.equal((await api('undo')).status,200)
assert.equal((await get('/p/hello')).status,200)
assert.equal((await api('restore',backup)).status,200)
assert.equal((await api('restore',{...backup,posts:[{}]})).status,400)
assert.equal((await get('/p/hello')).status,200)
assert.equal((await api('ai',{task:'draft',input:'test'})).status,400)
// 공개 페이지는 ADMIN_KEY가 없어도 열리고, 관리 API만 503
const nokey={DB:e.DB}
assert.equal((await worker.fetch(new Request(origin+'/p/hello'),nokey)).status,200)
assert.equal((await api('state',{},origin,{},nokey)).status,503)
// 잘못된 URL 인코딩은 404, 공개 페이지는 짧게 캐시
assert.equal((await get('/p/%E0%A4%A')).status,404)
for(const x of [await (await get('/')).text(),await (await get('/admin')).text()])assert(x.includes('Developed by <b>GPT PARK</b>')&&x.includes('https://www.youtube.com/@AIFACT-GPTPARK')&&x.includes('https://gptparkai.com/'))
assert.match((await get('/')).headers.get('cache-control'),/max-age=60/)
// 기호만 있는 주소 거부
assert.equal((await api('save',{...p,id:crypto.randomUUID(),slug:'-'})).status,400)
// 검색 설명이 없으면 Markdown 기호를 뺀 본문 앞부분 사용
const q={id:crypto.randomUUID(),slug:'second',title:'둘째',body:'## 소제목\n**굵게** 본문',desc:'',live:true}
assert.equal((await api('save',q)).status,200)
const html2=await (await get('/p/second')).text()
assert(html2.includes('content="소제목 굵게 본문"'))
// 글 순서는 작성일 기준: 오래된 글을 수정해도 순서와 작성일 유지
await new Promise(r=>setTimeout(r,5))
assert.equal((await api('save',{...p,body:'## 수정'})).status,200)
const st=await (await api('state')).json()
assert.deepEqual(st.posts.map(x=>x.slug),['second','hello'])
const hello=st.posts.find(x=>x.slug==='hello')
assert(hello.created<hello.date&&hello.created===backup.posts.find(x=>x.slug==='hello').created)
const home=await (await get('/')).text()
assert(home.indexOf('/p/second')<home.indexOf('/p/hello'))
// 위조 쿠키 거부, 전체 로그아웃 후 기존 쿠키 무효
const real=cookie
cookie=real.replace(/.$/,c=>c==='0'?'1':'0')
assert.equal((await api('state')).status,401)
cookie=real
assert.equal((await api('revoke')).status,200)
assert.equal((await api('state')).status,401)
cookie=(await api('login',{key:e.ADMIN_KEY})).headers.get('set-cookie').split(';')[0]
assert.equal((await api('state')).status,200)
// 로컬 자동 로그인 토큰: 설정된 경우에만, 정확한 값일 때만 허용
const tok='a'.repeat(48),ip2={'cf-connecting-ip':'203.0.113.20'}
assert.equal((await api('login',{once:tok},origin,ip2)).status,401)
e.LOCAL_LOGIN=tok
assert.equal((await api('login',{once:'b'.repeat(48)},origin,ip2)).status,401)
assert.equal((await api('login',{once:tok},origin,ip2)).status,200)
delete e.LOCAL_LOGIN
// 로그인 실패 10회 후 같은 IP는 15분간 429
const ip={'cf-connecting-ip':'203.0.113.9'}
for(let i=0;i<10;i++)assert.equal((await api('login',{key:'bad'},origin,ip)).status,401)
assert.equal((await api('login',{key:e.ADMIN_KEY},origin,ip)).status,429)
assert.equal((await api('login',{key:e.ADMIN_KEY},origin,{'cf-connecting-ip':'203.0.113.10'})).status,200)
e.OPENAI_API_KEY='mock'
globalThis.fetch=async()=>{throw new DOMException('timeout','TimeoutError')}
assert.equal((await api('ai',{task:'draft',input:'test'})).status,504)
globalThis.fetch=async()=>Response.json({choices:[{message:{content:'ok'}}]})
for(let i=0;i<20;i++)assert.equal((await api('ai',{task:['draft','seo','plan'][i%3],input:'test'})).status,i<19?200:429)
console.log('PASS: local auto-login, footer credit, auth, hmac, revoke, login limit, public without key, ordering, encoding, slug, desc, cache, origin, drafts, publication, uniqueness, escaping, sitemap, deletion, undo, backup, AI mocks and quota')
