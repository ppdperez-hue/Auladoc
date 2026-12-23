import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {extname,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
const port=Number(process.env.PORT||4173);
const types={'.mjs':'text/javascript; charset=utf-8','.woff2':'font/woff2','.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.png':'image/png','.svg':'image/svg+xml','.webmanifest':'application/manifest+json'};
const worker=await readFile('sw.js','utf8');
const files=new Set([...worker.match(/const CORE = \[(.*?)\];/s)[1].matchAll(/['"]\.\/([^'"]+)['"]/g)].map(m=>m[1]));
files.add('sw.js');
export function localServer(root='.',allowed=files){return createServer(async(req,res)=>{
 try{
  const url=new URL(req.url,'http://localhost');
  if(url.pathname==='/Auladoc'){res.writeHead(301,{Location:'/Auladoc/'});res.end();return}
  const path=url.pathname.replace(/^\/(Auladoc\/)?/,'')||'index.html';
  if(!allowed.has(path))throw Error();
  const data=await readFile(resolve(root,path));
  res.writeHead(200,{'Content-Type':types[extname(path)],'Cache-Control':'no-cache','X-Content-Type-Options':'nosniff'});
  res.end(data)
 }catch{res.writeHead(404);res.end()}
})}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url))localServer().listen(port,'127.0.0.1',()=>console.log('AulaDoc en http://127.0.0.1:'+port+'/Auladoc/'));
