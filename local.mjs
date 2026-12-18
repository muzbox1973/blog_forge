import {DatabaseSync} from 'node:sqlite'
import {createServer} from 'node:http'
import {randomBytes} from 'node:crypto'
import {fileURLToPath} from 'node:url'
import fs from 'node:fs'
import path from 'node:path'
import worker from './worker.mjs'
export function db(file=':memory:'){
 const d=new DatabaseSync(file)
 return {prepare(sql){let a=[],s=d.prepare(sql);return {bind(...args){a=args;return this},first:()=>s.get(...a),run:()=>s.run(...a),all:()=>({results:s.all(...a)})}},
 batch(ops){d.exec('BEGIN');try{ops.forEach(o=>o.run());d.exec('COMMIT')}catch(e){d.exec('ROLLBACK');throw e}}}
}
// dir: admin.secret과 private.sqlite를 둘 폴더
export function serve({dir=process.cwd(),port=8787}={}){
 const secret=path.join(dir,'admin.secret')
 if(!fs.existsSync(secret))fs.writeFileSync(secret,randomBytes(32).toString('hex'),{mode:0o600})
 const env={DB:db(path.join(dir,'private.sqlite')),ADMIN_KEY:fs.readFileSync(secret,'utf8').trim(),OPENAI_API_KEY:process.env.OPENAI_API_KEY,AI_MODEL:process.env.AI_MODEL,LOCAL_LOGIN:randomBytes(24).toString('hex')}
 const host='127.0.0.1:'+port,origin='http://'+host
 const server=createServer(async(r,w)=>{
 try{
 if(r.headers.host!==host){w.writeHead(403);return w.end()}
 const parts=[];for await(const part of r)parts.push(part)
 const resp=await worker.fetch(new Request(origin+r.url,{method:r.method,headers:r.headers,body:parts.length?Buffer.concat(parts):undefined}),env)
 w.writeHead(resp.status,Object.fromEntries(resp.headers));w.end(Buffer.from(await resp.arrayBuffer()))
 }catch{if(!w.headersSent)w.writeHead(500);w.end()}
 })
 return new Promise((ok,fail)=>{server.once('error',fail);server.listen(port,'127.0.0.1',()=>ok({server,origin,secret,key:env.ADMIN_KEY,auto:origin+'/admin#once='+env.LOCAL_LOGIN}))})
}
// import.meta.main(Node 24.2+) 대신 직접 비교해 구버전 Node에서도 조용히 멈추지 않게 합니다.
if(import.meta.url&&process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 serve().then(x=>console.log('자동 로그인 주소: '+x.auto+'\nADMIN_KEY: '+x.secret),x=>{console.error(x.code==='EADDRINUSE'?'8787 포트를 이미 다른 프로그램이 쓰고 있습니다.':x.message);process.exitCode=1})
}
