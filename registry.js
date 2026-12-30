(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.Registry=api;})(globalThis,function(){
'use strict';
const seed=Object.freeze({
 L17110MH1973PLC019786:{name:'Reliance Industries Limited',source:'Reliance investor disclosure, FY 2025-26',url:'https://www.ril.com/sites/default/files/reports/BRSR202526.pdf'},
 L22210MH1995PLC084781:{name:'Tata Consultancy Services Limited',source:'TCS investor FAQ',url:'https://www.tcs.com/investor-relations/investor-faqs'},
 L85110KA1981PLC013115:{name:'Infosys Limited',source:'Infosys investor FAQ',url:'https://www.infosys.com/investors/shareholder-services/faqs.html'},
 'AAA-1234':{name:'Stride Industries Limited Liability Partnership',source:'Bloomberg LEI record, updated February 2026',url:'https://lei.bloomberg.com/leis/view/9845003DIGME84E41D20',state:'Maharashtra',year:'2010',status:'Active (LEI entity status)'},
 'AAI-8885':{name:'PricewaterhouseCoopers Services LLP',source:'PwC India publication, September 2026',url:'https://www.pwc.in/assets/pdfs/indias-2030-saf-roadmap-turning-mandates-into-action.pdf'}
});
const clean=v=>String(v??'').trim(), norm=v=>clean(v).toUpperCase();
const canonical=v=>clean(v).toLowerCase().replace(/[^a-z0-9]/g,'');
const idPattern=/^(?:[LU]\d{5}[A-Z]{2}\d{4}[A-Z]{3}\d{6}|[A-Z]{3}-\d{4})$/;
const idNormalize=v=>norm(v).replace(/^([A-Z]{3})(\d{4})$/,'$1-$2');
const yearOf=v=>{const s=clean(v);const m=s.match(/(?:^|[^0-9])((?:18|19|20)\d{2})(?:[^0-9]|$)/);return m&&Number(m[1])<=new Date().getFullYear()?m[1]:null;};
const aliases={id:['cin','llpin','cinllpin','cinfcrnllpinfllpin','corporateidentificationnumber','corporateidentitynumber','llpidentificationnumber','identifier'],name:['companyname','llpname','companyllpname','nameofcompany','nameofllp','name','registeredname','legalname'],status:['companystatus','llpstatus','status','companystatusforfiling','registrationstatus','llpstatusforfiling'],state:['companystatecode','companystate','registeredstate','state','statecode','llpstate'],date:['companyregistrationdate','dateofregistration','dateofincorporation','incorporationdate','llpincorporationdate','registrationdate','yearofincorporation','incorporationyear','dateofllpincorporation']};
function fields(header){const h=header.map(canonical),out={};for(const [k,values] of Object.entries(aliases))out[k]=values.map(v=>h.indexOf(v)).filter(i=>i>=0);if(!out.id.length||!out.name.length)throw Error('CSV requires CIN/LLPIN and company/LLP name columns.');return out;}
function pick(row,indexes){for(const i of indexes)if(clean(row[i])&&!/^(?:NA|N\/A|NULL)$/i.test(clean(row[i])))return clean(row[i]);return '';}
function rowRecord(row,columns,source){const id=idNormalize(pick(row,columns.id)),name=pick(row,columns.name);if(!idPattern.test(id)||!name)return null;return {id,name,status:pick(row,columns.status)||null,state:pick(row,columns.state)||null,year:yearOf(pick(row,columns.date)),source,kind:'import'};}
// RFC 4180 CSV parser: incremental chunk handling, quoted commas/newlines and escaped quotes.
function parser(onRow){let field='',row=[],inQuote=false,quotePending=false,afterCR=false,first=true;function emitField(){row.push(field);field='';}function emitRow(){emitField();if(row.some(v=>v.trim()))onRow(row);row=[];}function character(c){if(first){first=false;if(c==='\uFEFF')return;}if(afterCR){afterCR=false;if(c==='\n')return;}if(inQuote){if(quotePending){if(c==='"'){field+='"';quotePending=false;return;}inQuote=false;quotePending=false;}else{if(c==='"')quotePending=true;else field+=c;return;}}if(c==='"'&&!field){inQuote=true;}else if(c===','){emitField();}else if(c==='\r'||c==='\n'){emitRow();afterCR=c==='\r';}else field+=c;}return {push(chunk){for(const c of chunk)character(c);},finish(){if(inQuote&&!quotePending)throw Error('CSV contains an unterminated quoted field.');if(field||row.length)emitRow();}};}
function scanFactory(wanted,source){const records=new Map(),conflicts=new Set();let cols=null,count=0;const p=parser(row=>{if(!cols){cols=fields(row);return;}count++;const record=rowRecord(row,cols,source);if(record&&wanted.has(record.id)){const old=records.get(record.id);if(old&&norm(old.name)!==norm(record.name)){records.delete(record.id);conflicts.add(record.id);}else if(!conflicts.has(record.id))records.set(record.id,record);}});return {push:p.push,finish(){p.finish();if(!cols)throw Error('CSV is empty.');return {records,conflicts,count};}};}
function scanText(text,wanted,source='Imported CSV'){const s=scanFactory(wanted,source);s.push(text);return s.finish();}
async function scanFile(file,wanted){const scanner=scanFactory(wanted,file.name);const reader=file.stream().getReader(),decoder=new TextDecoder();try{while(true){const {value,done}=await reader.read();if(done)break;scanner.push(decoder.decode(value,{stream:true}));}scanner.push(decoder.decode());return scanner.finish();}finally{reader.releaseLock();}}
function sourceMatch(id){const s=seed[id];return s?{...s,id,kind:'publication',status:s.status??null}:null;}
function normalizeLive(id,payload){const d=payload?.data??payload;const actual=idNormalize(d?.cin??d?.llpin??d?.id);const name=clean(d?.company_name??d?.llp_name??d?.name);if(actual!==id||!name)throw Error('Provider response did not match requested ID.');return {id,name,status:clean(d.status??d.company_status??d.llp_status)||null,state:clean(d.state??d.registered_state)||null,year:yearOf(d.incorporation_date??d.date_of_incorporation),source:'Verizol API',kind:'live',updated:clean(d.last_updated)||null};}
function merge(a,b){if(!a)return b;if(!b)return a;if(norm(a.name)!==norm(b.name))return {id:a.id,kind:'conflict',name:null,source:'Conflicting imported records'};return {...a,...b,status:b.status||a.status,state:b.state||a.state,year:b.year||a.year};}
async function gleifLookup(ids,fetcher=fetch){
 const requested=new Set(ids),records=new Map();
 const params=new URLSearchParams({'filter[entity.registeredAs]':ids.join(','),'page[size]':'100'});
 const reply=await fetcher('https://api.gleif.org/api/v1/lei-records?'+params,{signal:AbortSignal.timeout(20000),headers:{Accept:'application/vnd.api+json'}});
 if(!reply.ok)throw Error('Public LEI lookup returned HTTP '+reply.status+'.');
 const payload=await reply.json();if(!Array.isArray(payload.data))throw Error('Unexpected public LEI response.');
 for(const row of payload.data){const a=row.attributes,e=a?.entity,id=idNormalize(e?.registeredAs);
  if(!requested.has(id)||e?.registeredAt?.id!=='RA000394'||!clean(e?.legalName?.name))continue;
  const region=clean(e?.legalAddress?.region),record={id,name:e.legalName.name,kind:'lei',source:'GLEIF public LEI index',status:e.status?e.status+' (LEI entity status)':null,state:region.startsWith('IN-')?region.slice(3):null,year:yearOf(e?.creationDate),updated:clean(a?.registration?.lastUpdateDate)||null,url:/^[A-Z0-9]{20}$/.test(clean(a?.lei??row.id))?'https://lei.bloomberg.com/leis/view/'+(a?.lei??row.id):null};
  const old=records.get(id);if(old?.kind==='conflict')continue;records.set(id,merge(old,record));
 }
 for(const id of ids)if(!records.has(id))records.set(id,{id,kind:'lei_not_found',source:'GLEIF: no exact MCA-linked LEI match'});
 return records;
}
function csv(rows){const h=['Line','Identifier','Format validity','Entity','Registered name','Registry lookup','Registration status','Listing','State','Incorporation year','Company type','Industry code','Registration number','Source','Errors'];const esc=v=>{let s=String(v??'');if(/^[=+\-@\t\r]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"';};return [h,...rows.map(r=>{const m=r.match;return [r.line,r.id,r.valid?'Valid format':'Invalid',r.kind,m?.name,r.valid?(m?.kind??'not checked'):'not applicable',m?.status,r.valid?r.listing:null,r.valid?(m?.state||r.state):null,r.valid?(m?.year||r.year):null,r.valid?r.companyType:null,r.valid?r.industry:null,r.valid?r.registration:null,m?.source,r.errors.join('; ')];})].map(r=>r.map(esc).join(',')).join('\r\n');}
return {seed,sourceMatch,idPattern,idNormalize,yearOf,parser,scanText,scanFactory,scanFile,normalizeLive,gleifLookup,merge,csv};
});


