// BLOGFORGE.exe 진입점: exe 옆 폴더에 admin.secret, private.sqlite를 두고 로컬 블로그를 엽니다.
const warn=process.emitWarning
process.emitWarning=(w,...a)=>{if(!/SQLite/i.test(String(w)))warn.call(process,w,...a)}
const path=require('node:path'),{exec}=require('node:child_process')
let sea=false;try{sea=require('node:sea').isSea()}catch{}
const dir=sea?path.dirname(process.execPath):process.cwd()
const port=Number(process.env.BLOGFORGE_PORT)||8787
const hold=code=>{console.log('\n창을 닫거나 Enter를 누르면 종료합니다.');process.stdin.resume();process.stdin.once('data',()=>process.exit(code))}
console.log('BLOGFORGE 1.0 RC2 로컬 실행기')
console.log('Developed by GPT PARK · https://www.youtube.com/@AIFACT-GPTPARK · https://gptparkai.com/\n')
require('./local.mjs').serve({dir,port}).then(x=>{
 console.log('브라우저에서 관리실이 열리고 자동으로 로그인됩니다.')
 console.log('브라우저가 안 열리면 아래 주소를 Ctrl+클릭하거나 복사해 주소창에 붙여 넣으세요.')
 console.log('자동 로그인 주소 : '+x.auto)
 console.log('관리 키     : '+x.key)
 console.log('데이터 폴더 : '+dir+'  (admin.secret, private.sqlite)')
 console.log('\n키와 private.sqlite는 공유하지 마세요. 이 창을 닫으면 서버가 종료됩니다.')
 if(!process.env.BLOGFORGE_NO_BROWSER)exec('start "" "'+x.auto+'"')
},x=>{
 console.error(x.code==='EADDRINUSE'?port+' 포트를 이미 다른 프로그램이 쓰고 있습니다. BLOGFORGE가 이미 실행 중인지 확인하세요.':'시작하지 못했습니다: '+x.message)
 hold(1)
})
