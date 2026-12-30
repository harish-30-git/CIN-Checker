'use strict';
const http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const Registry=require('./registry'),validator=require('./validator');
const MAX=25;
async function lookupOne(id,key,fetcher=fetch){
 const kind=id.includes('-')?'llps':'companies';
 try{const response=await fetcher('https://api.verizol.ai/v1/'+kind+'/'+encodeURIComponent(id),{headers:{Authorization:'Bearer '+key,Accept:'application/json'},signal:AbortSignal.timeout(15000),redirect:'error'});
 if(response.status===404)return {id,kind:'not_found',source:'Verizol API'};
 if(!response.ok)return {id,kind:'unavailable',source:'Verizol API (HTTP '+response.status+')'};
 const match=Registry.normalizeLive(id,await response.json());if(/^vz_test/i.test(key)){match.kind='sandbox';match.source='Verizol sandbox (not registry verification)';}return match;
 }catch{return {id,kind:'unavailable',source:'Verizol API (request or response error)'};}
}
function json(res,status,value){res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});res.end(JSON.stringify(value));}
function createServer(key=process.env.VERIZOL_API_KEY||'',fetcher=fetch){return http.createServer(async(req,res)=>{
 const url=new URL(req.url,'http://localhost');const host=req.headers.host??'';if(!/^(localhost|127\.0\.0\.1)(:\d+)?$/.test(host))return json(res,403,{error:'Local access only.'});
 if(req.headers.origin&&req.headers.origin!=='http://'+host)return json(res,403,{error:'Cross-origin request blocked.'});
 if(url.pathname==='/api/config'&&req.method==='GET')return json(res,200,{enabled:!!key});
 if(url.pathname==='/api/lookup'&&req.method==='POST'){
 if(!key)return json(res,503,{error:'Live API key not configured.'});
 if(!/^application\/json(?:;|$)/i.test(req.headers['content-type']||''))return json(res,415,{error:'Expected JSON.'});
 let text='';try{for await(const chunk of req){text+=chunk;if(text.length>8192)return json(res,413,{error:'Request too large.'});}const body=JSON.parse(text);if(!Array.isArray(body.ids)||body.ids.some(id=>typeof id!=='string'))return json(res,400,{error:'Provide an array of identifiers.'});const ids=[...new Set(body.ids)];if(!ids.length||ids.length>MAX||ids.some(id=>!validator.check(id).valid||id!==id.toUpperCase()||id!==id.trim()))return json(res,400,{error:'Provide 1–25 valid, uppercase identifiers.'});const values=[];for(const id of ids){const result=await lookupOne(id,key,fetcher);values.push(result);if(result.source?.includes('HTTP 429')||result.source?.includes('HTTP 401')||result.source?.includes('HTTP 403')){for(const remaining of ids.slice(values.length))values.push({id:remaining,kind:'unavailable',source:'Provider limit or authentication error; not requested'});break;}}return json(res,200,{records:values});}catch{return json(res,400,{error:'Invalid request body.'});}
 }
 const assets={'/':'index.html','/index.html':'index.html','/styles.css':'styles.css','/validator.js':'validator.js','/registry.js':'registry.js','/app.js':'app.js'};const file=assets[url.pathname];if(!file||req.method!=='GET')return json(res,404,{error:'Not found.'});const mime=file.endsWith('.html')?'text/html':file.endsWith('.css')?'text/css':'text/javascript';res.writeHead(200,{'Content-Type':mime+'; charset=utf-8','X-Content-Type-Options':'nosniff','Cache-Control':'no-store'});fs.createReadStream(path.join(__dirname,file)).pipe(res);
});}
if(require.main===module){const port=Number(process.env.PORT||3000);createServer().listen(port,'127.0.0.1',()=>console.log('CIN Checker: http://127.0.0.1:'+port+' | API '+(process.env.VERIZOL_API_KEY?'configured':'disabled')));}
module.exports={createServer,lookupOne};
