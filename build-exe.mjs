// Node SEA로 BLOGFORGE.exe를 만듭니다. 사용: node build-exe.mjs
import {execFileSync} from 'node:child_process'
import fs from 'node:fs'
const run=(cmd,args)=>execFileSync(cmd,args,{stdio:'inherit',shell:cmd==='npx'&&process.platform==='win32'})
fs.mkdirSync('dist',{recursive:true})
run('npx',['--yes','esbuild@0.28.2','app.cjs','--bundle','--platform=node','--format=cjs','--target=node24','--log-level=error','--outfile=dist/app.bundle.cjs'])
fs.writeFileSync('dist/sea-config.json',JSON.stringify({main:'dist/app.bundle.cjs',output:'dist/sea-prep.blob',disableExperimentalSEAWarning:true}))
run(process.execPath,['--experimental-sea-config','dist/sea-config.json'])
const exe='dist/BLOGFORGE'+(process.platform==='win32'?'.exe':'')
fs.copyFileSync(process.execPath,exe)
run('npx',['--yes','postject@1.0.0-alpha.6',exe,'NODE_SEA_BLOB','dist/sea-prep.blob','--sentinel-fuse','NODE_SEA_FUSE_fce680ab2cc467b6e072b8b5df1996b2'])
for(const f of ['app.bundle.cjs','sea-config.json','sea-prep.blob'])fs.rmSync('dist/'+f)
console.log('완료: '+exe)
