export function esc(x){return String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')}
export function markdown(x){return esc(x).split('\n').map(l=>{let t=l.startsWith('### ')?'h3':l.startsWith('## ')?'h2':'p';return '<'+t+'>'+l.replace(/^#{2,3} /,'').replace(/\*\*(.+?)\*\*/g,'<strong>$1</strong>')+'</'+t+'>'}).join('')}
export function layout(title,body,s,meta){return `<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)}</title>${meta}<style>
*{box-sizing:border-box}body{--accent:#146254;--bg:#eff4ed;background:var(--bg);color:#202d2c;font:16px/1.8 system-ui,sans-serif;margin:0;overflow-wrap:anywhere}body.ink{--accent:#353e9a;--bg:#eff1fc}body.clay{--accent:#983c22;--bg:#fbefe4}main{max-width:900px;margin:auto;padding:4vw 5vw 10vh}h1{font-size:clamp(32px,5vw,56px);line-height:1.25;letter-spacing:-.05em}h2{line-height:1.4}small,b,a{color:var(--accent)}small,b{letter-spacing:.08em;font-weight:700}a{text-decoration:none}a:hover{text-decoration:underline}article,section{background:#fff;border-radius:20px;padding:clamp(16px,4vw,36px);margin:18px 0}hr{margin:32px 0;border:0;border-top:1px solid #becdc6}
input,textarea,select,button{font:inherit;padding:10px 14px;border-radius:10px;border:1px solid #cbd5cf;width:100%;margin:5px 0 14px;background:white;color:inherit}button{cursor:pointer;width:auto;background:var(--accent);color:white;border:0;margin:5px 4px 5px 0}button.alt{background:var(--bg);color:var(--accent)}button:disabled{opacity:.5}textarea{resize:vertical}nav{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px}summary{cursor:pointer;font-weight:bold}pre{white-space:pre-wrap;font:inherit}#msg:not(:empty){background:#243c38;color:white;padding:12px;position:sticky;top:8px;border-radius:10px;z-index:1}label{display:block;margin-top:12px}p{white-space:pre-wrap}.note{background:#eef5f0;border-left:4px solid var(--accent);padding:12px 16px;border-radius:8px;white-space:normal}footer{max-width:900px;margin:0 auto;padding:24px 5vw 40px;border-top:1px solid #becdc6;font-size:14px;color:#5b6b67;text-align:center}footer b{letter-spacing:0}ol{padding-left:1.4em}li{margin:8px 0}li p{white-space:normal}
</style></head><body class="${esc(s.theme||'forest')}"><main>${body}</main><footer>Developed by <b>GPT PARK</b> · <a href="https://www.youtube.com/@AIFACT-GPTPARK" target="_blank" rel="noopener">YouTube</a> · <a href="https://gptparkai.com/" target="_blank" rel="noopener">gptparkai.com</a></footer></body></html>`}
function client(){
 const $=id=>document.getElementById(id),v=id=>$(id).value.trim()
 let state,id,dirty=false
 const say=x=>$('msg').textContent=x
 async function api(path,data={}){
 const r=await fetch('/api/'+path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)})
 if(!r.ok){if(r.status===401)$('login').hidden=false;throw Error(await r.text())}
 return r.json()
 }
 function click(k,fn){$(k).onclick=async()=>{say('');$(k).disabled=true;try{await fn()}catch(x){say(x.message)}finally{$(k).disabled=false}}}
 function edit(p={}){
 if(dirty&&!confirm('저장하지 않은 내용을 버릴까요?'))return
 id=p.id||crypto.randomUUID()
 for(const k of ['title','slug','desc','body'])$(k).value=p[k]||''
 $('remove').hidden=!p.id;$('out').textContent='';$('preview').innerHTML='';dirty=false;check();$('editor').scrollIntoView()
 }
 function check(){
 $('audit').textContent='SEO  /  '+[v('title')?'✓ 제목':'제목 필요',v('desc')?'✓ 설명':'설명 권장',/^## /m.test(v('body'))?'✓ 소제목':'소제목 권장',v('body').length+'자'].join('  ·  ')
 }
 async function load(){
 state=await api('state')
 $('login').hidden=true;$('settings').hidden=false;$('studio').hidden=!state.site
 $('settings').open=!state.site
 $('guide').open=!state.site
 if(!state.site)return
 document.body.className=state.site.theme
 for(const k in state.site)$(k).value=state.site[k]
 $('label').textContent=state.site.name
 $('ai').textContent=state.ai?'OpenAI 연결 키 등록됨':'AI 사용 시 OPENAI_API_KEY 등록 필요'
 $('posts').replaceChildren()
 if(!state.posts.length)$('posts').textContent='첫 글을 작성해 보세요.'
 for(const p of state.posts){let item=document.createElement('button');item.className='alt';item.textContent=(p.live?'공개 · ':'초안 · ')+p.title;item.onclick=()=>edit(p);$('posts').append(item)}
 if(!id)id=crypto.randomUUID()
 }
 click('enter',async()=>{if(!v('key'))throw Error('관리 키를 붙여 넣어 주세요. 키 위치는 아래 "관리 키는 어디에 있나요?"를 누르면 보입니다.');await api('login',{key:v('key')});$('key').value='';await load()})
 $('key').onkeydown=e=>{if(e.key==='Enter')$('enter').click()}
 click('exit',async()=>{await api('logout');dirty=false;location.reload()})
 click('revoke',async()=>{if(confirm('이 브라우저를 포함해 모든 기기의 로그인을 끊을까요?')){await api('revoke');dirty=false;location.reload()}})
 click('setup',async()=>{await api('site',{name:v('name'),about:v('about'),theme:v('theme')});await load();say('설정을 저장했습니다.')})
 click('new',()=>edit())
 $('editor').oninput=()=>{dirty=true;check()}
 window.onbeforeunload=e=>{if(dirty){e.preventDefault();e.returnValue=true}}
 click('view',()=>{$('preview').innerHTML=markdown(v('body'))})
 for(const k of ['draft','publish'])click(k,async()=>{
 const live=k==='publish'
 if(!confirm(live?'이 글을 인터넷에 공개할까요?':'초안으로 저장할까요? 공개 중이면 비공개로 바뀝니다.'))return
 const slug=v('slug')||v('title').toLowerCase().replace(/[^가-힣a-z0-9]+/g,'-').slice(0,70).replace(/^-+|-+$/g,'')||'post-'+id.slice(0,8)
 await api('save',{id,title:v('title'),slug,desc:v('desc'),body:v('body'),live})
 $('slug').value=slug;dirty=false;await load();$('remove').hidden=false;say(live?'발행했습니다.':'초안을 저장했습니다.')
 })
 click('remove',async()=>{if(confirm('이 글을 삭제할까요?')){await api('remove',{id});dirty=false;edit();await load()}})
 for(const [k,task] of [['write','draft'],['seo','seo'],['plan','plan']])click(k,async()=>{
 const input=[v('about'),v('title'),v('desc'),v('body')].join('\n').slice(0,12000)
 if(!confirm('소개와 편집 내용 최대 12,000자를 OpenAI에 전송합니다. API 비용이 발생할 수 있습니다.'))return
 say('AI 작업 중…');$('out').textContent=(await api('ai',{input,task})).output;say('출처와 사실관계를 직접 확인하세요.')
 })
 click('apply',()=>{if($('out').textContent){$('body').value+='\n'+$('out').textContent;dirty=true;check()}})
 click('backup',async()=>{let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(await api('state'),null,2)],{type:'application/json'}));a.download='blogforge-'+Date.now()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)})
 for(const k of ['restore','undo'])click(k,async()=>{if(confirm('현재 설정과 글 전체를 바꿉니다. 백업을 받으셨나요?')){await api(k,k==='restore'?JSON.parse(await $('file').files[0].text()):{});dirty=false;location.reload()}})
 const once=new URLSearchParams(location.hash.slice(1)).get('once')
 if(once)history.replaceState(null,'',location.pathname)
 ;(once?api('login',{once}).catch(()=>say('자동 로그인에 실패했습니다. exe 검은 창의 자동 로그인 주소를 다시 열거나 관리 키를 붙여 넣어 주세요.')):Promise.resolve()).then(load).catch(e=>{if(!e.message.includes('로그인'))say(e.message)})
}
export const admin={js:[esc,markdown].join('\n')+'\n;('+client+')()',page:`
<nav><b>◩ BLOGFORGE</b><a href="/" target="_blank" rel="noopener">블로그 보기 ↗</a></nav><div role="status" id="msg"></div>
<section id="login"><small>01 / OWNER</small><h1>내 블로그 관리실</h1><p class="note"><b>BLOGFORGE.exe로 실행했다면 키를 입력할 필요가 없습니다.</b> 자동으로 로그인됩니다. 이 화면이 계속 보이면 exe 검은 창의 <b>자동 로그인 주소</b>를 Ctrl+클릭하세요.</p><label>관리 키 붙여 넣기<input type="password" id="key" placeholder="64자리 영문·숫자 키를 Ctrl+V로 붙여 넣기" autocomplete="current-password"></label><button id="enter">관리실 열기 →</button><details><summary>🔑 관리 키는 어디에 있나요?</summary><ol><li><b>내 PC(exe)</b>: 검은 창의 "관리 키 :" 뒤 글자, 또는 exe 옆 <code>admin.secret</code> 파일을 메모장으로 열면 보이는 글자</li><li><b>Cloudflare에 배포했다면</b>: 배포할 때 ADMIN_KEY 칸에 넣은 키 (Start.html에서 만들어 보관한 키)</li></ol></details></section>

<details id="settings" hidden><summary>사이트 설정</summary><section><small>02 / IDENTITY</small><label>블로그 이름<input id="name" maxlength="60"></label><label>소개 · 독자 · 목표<textarea id="about" maxlength="200"></textarea></label><label>03 / 테마<select id="theme"><option value="forest">숲 · 그린</option><option value="ink">잉크 · 블루</option><option value="clay">흙 · 테라코타</option></select></label><button id="setup">설정 저장 후 시작 →</button></section></details>
<details id="guide" open><summary>📘 처음이라면 여기부터 · 단계별 사용 안내</summary>
<section><small>0 / 시작 전 준비 (미리 해 둘 것)</small>
<p><b>A. 내 PC에서 쓰기만 할 때</b></p><ol>
<li><b>64비트 Windows 10 또는 11</b> PC. 다른 프로그램 설치는 필요 없습니다.</li>
<li><b>BLOGFORGE.exe를 둘 빈 폴더</b> (예: 바탕화면에 만든 "내블로그" 폴더). 다운로드 폴더나 OneDrive 동기화 폴더는 피하세요. 이 폴더에 글과 키가 저장됩니다.</li>
<li><b>새로 설치한 Windows 11</b>이라면 exe가 경고 없이 막힐 수 있습니다. <b>Windows 보안 → 앱 및 브라우저 컨트롤 → 스마트 앱 컨트롤</b>을 끄면 실행됩니다(한 번 끄면 Windows를 다시 설치하기 전에는 다시 켤 수 없습니다).</li>
<li><b>블로그 이름, 한 줄 소개(누구를 위한 블로그인지), 첫 글 주제</b>를 미리 정해 두면 바로 시작할 수 있습니다.</li>
</ol>
<p><b>B. 인터넷에 공개할 때 (추가 준비)</b></p><ol>
<li><b>이메일 주소</b> 1개 (계정 가입과 인증용)</li>
<li><b>GitHub 계정</b>: github.com 에서 무료 가입하고 이메일 인증까지 마칩니다.</li>
<li><b>Cloudflare 계정</b>: dash.cloudflare.com 에서 무료 가입하고 이메일 인증까지 마칩니다. 처음 배포할 때 <code>workers.dev</code> 하위 주소 이름을 정하라고 나올 수 있으니 원하는 영문 이름을 생각해 두세요.</li>
<li><b>키를 보관할 곳</b>: 비밀번호 관리자나 나만 보는 안전한 메모. 관리 키를 잃어버리면 관리실에 들어갈 수 없습니다.</li>
<li>(선택) <b>내 도메인</b>을 쓰려면 도메인을 미리 구입해 두세요. 없으면 무료 workers.dev 주소를 씁니다.</li>
</ol>
<p><b>C. AI 기능을 쓸 때 (선택)</b></p><ol>
<li><b>OpenAI API 키</b>: platform.openai.com 에서 가입 → 결제 수단 등록·크레딧 충전 → API Keys에서 키 발급. ChatGPT 유료 구독과는 별개입니다.</li>
<li>같은 곳의 <b>사용 한도(Limits)</b>에서 월 사용 금액 상한을 설정해 두세요.</li>
</ol>
<p><b>D. 백업 보관 장소</b>: 백업 파일(JSON)을 둘 USB나 클라우드 폴더를 정해 두세요.</p></section>
<section><small>A / 내 PC에서 체험하기 (BLOGFORGE.exe)</small><ol>
<li><b>BLOGFORGE.exe를 빈 폴더에 넣고 더블클릭</b>합니다. 파란색 "Windows의 PC 보호" 창이 뜨면 <b>추가 정보 → 실행</b>을 누릅니다.</li>
<li>검은 창이 열리고 이 관리실이 브라우저에 자동으로 뜹니다. 검은 창이 블로그 서버이므로 <b>쓰는 동안 닫지 마세요</b>.</li>
<li>키를 입력할 필요 없이 <b>자동으로 로그인</b>됩니다. 로그인 화면이 보이면 검은 창의 <b>자동 로그인 주소</b>를 Ctrl+클릭하세요.</li>
<li><b>사이트 설정</b>에서 블로그 이름, 소개, 테마를 고르고 <b>설정 저장 후 시작</b>을 누릅니다.</li>
<li>끝낼 때는 검은 창을 닫습니다. 다시 실행하면 글이 그대로 남아 있습니다(<code>private.sqlite</code>). 이 두 파일은 남에게 주지 마세요.</li>
</ol></section>
<section><small>B / 인터넷에 공개하기 (Cloudflare 배포)</small><ol>
<li><b>Cloudflare</b>(무료 플랜)와 <b>GitHub</b> 계정을 만듭니다.</li>
<li><b>Start.html</b>을 열면 공개용 관리 키가 자동으로 만들어집니다. <b>키 복사</b>를 눌러 비밀번호 관리자 등 안전한 곳에 보관합니다. 내 PC의 admin.secret 키와는 다른 키입니다.</li>
<li>Start.html의 <b>Cloudflare 배포 화면 열기</b>를 누르고 Cloudflare·GitHub 연결을 승인합니다.</li>
<li>프로젝트 이름과 새 D1 데이터베이스 이름을 확인하고, <b>ADMIN_KEY</b> 칸에 2번의 키를 붙여 넣은 뒤 배포합니다. 칸이 안 보이면 배포 후 Worker → <b>설정 → Variables and Secrets</b>에서 ADMIN_KEY를 <b>Secret</b>으로 추가합니다.</li>
<li>배포가 끝나면 <code>https://이름.계정.workers.dev</code> 같은 주소가 생깁니다. 뒤에 <code>/admin</code>을 붙여 열고 키로 로그인합니다.</li>
<li>503 오류가 나오면 DB 바인딩 이름이 <code>DB</code>인지, ADMIN_KEY가 32자 이상인지 확인합니다.</li>
</ol></section>
<section><small>C / 글쓰기 · 백업 · AI</small><ol>
<li><b>＋ 새 글</b>을 누르고 제목, 글 주소(비우면 제목으로 자동 생성), 검색 설명, 본문을 씁니다. 본문 줄 앞에 <code>## </code>를 붙이면 소제목, <code>**글자**</code>는 굵게 표시됩니다.</li>
<li><b>미리보기</b>로 확인합니다. <b>초안 저장</b>은 나만 보이고, <b>공개 발행</b>을 누르면 <code>/p/글주소</code>로 공개됩니다. 방문자 화면 반영까지 최대 1분 걸릴 수 있습니다.</li>
<li>내 글 목록에서 글을 눌러 수정하거나 삭제합니다. 실수했다면 <b>백업 및 복구 → 직전 글 작업 되돌리기</b>를 누릅니다.</li>
<li>중요한 작업 전에는 <b>JSON 다운로드</b>로 백업 파일을 받아 둡니다. 다른 곳으로 옮길 때는 새 설치에서 사이트 설정을 마친 뒤 <b>파일로 전체 복원</b>을 누릅니다. 기존 글은 모두 백업 내용으로 바뀝니다.</li>
<li><b>AI 작업실</b>은 OpenAI API 키가 있어야 합니다. Cloudflare에서는 Worker Secret에 <code>OPENAI_API_KEY</code>를 추가하고, 내 PC에서는 PowerShell에서 <code>$env:OPENAI_API_KEY="키"; .\\BLOGFORGE.exe</code>로 실행합니다. 하루 20회까지 쓸 수 있고, 결과는 사실을 확인한 뒤 <b>결과를 본문 끝에 추가</b>합니다.</li>
<li>공용 PC라면 다 쓴 뒤 <b>로그아웃</b>합니다. 로그인이 새어 나간 것 같으면 <b>모든 기기에서 로그아웃</b>을 누릅니다.</li>
</ol></section></details>
<div id="studio" hidden><h1 id="label"></h1><nav><b>내 글</b><button id="new">＋ 새 글</button></nav><div id="posts"></div>
<section id="editor"><small>EDITOR / 글쓰기</small><label>제목 또는 주제<input id="title" maxlength="120"></label><label>글 주소<input id="slug" placeholder="비워 두면 제목에서 생성 · 한글, 영문 소문자, 숫자, -" maxlength="90"></label><label>검색 설명<input id="desc" maxlength="300"></label>
<label>본문<textarea id="body" rows="12" placeholder="## 소제목, ### 작은 제목, **강조**" maxlength="60000"></textarea></label><p id="audit"></p>
<details><summary>✦ AI 작업실</summary><p id="ai"></p><button id="plan">7일 전략</button><button id="write">초안 작성</button><button id="seo">SEO 진단</button><pre id="out"></pre><button id="apply" class="alt">결과를 본문 끝에 추가</button></details><hr>
<button id="view" class="alt">미리보기</button><button id="draft" class="alt">초안 저장</button><button id="publish">공개 발행 ↗</button><button hidden class="alt" id="remove">삭제</button><div id="preview"></div></section>
<details><summary>백업 및 복구</summary><button id="backup">JSON 다운로드</button><button id="undo" class="alt">직전 글 작업 되돌리기</button><input type="file" id="file" accept=".json"><button id="restore">파일로 전체 복원</button></details><hr><button id="exit">로그아웃</button><button id="revoke" class="alt">모든 기기에서 로그아웃</button></div>`}
