(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.CinChecker=api;})(typeof globalThis==='object'?globalThis:this,function(){
'use strict';
const states=Object.freeze({AN:'Andaman and Nicobar Islands',AP:'Andhra Pradesh',AR:'Arunachal Pradesh',AS:'Assam',BR:'Bihar',CG:'Chhattisgarh',CH:'Chandigarh',DD:'Daman and Diu (legacy)',DH:'Dadra and Nagar Haveli and Daman and Diu',DL:'Delhi',DN:'Dadra and Nagar Haveli (legacy)',GA:'Goa',GJ:'Gujarat',HP:'Himachal Pradesh',HR:'Haryana',JH:'Jharkhand',JK:'Jammu and Kashmir',KA:'Karnataka',KL:'Kerala',LA:'Ladakh',LD:'Lakshadweep',MH:'Maharashtra',ML:'Meghalaya',MN:'Manipur',MP:'Madhya Pradesh',MZ:'Mizoram',NL:'Nagaland',OD:'Odisha',OR:'Odisha (legacy code)',PB:'Punjab',PY:'Puducherry',RJ:'Rajasthan',SK:'Sikkim',TN:'Tamil Nadu',TR:'Tripura',TS:'Telangana',TG:'Telangana',UK:'Uttarakhand',UP:'Uttar Pradesh',UR:'Uttarakhand (legacy code)',UT:'Uttarakhand',WB:'West Bengal',CT:'Chhattisgarh'});
const types=Object.freeze({PLC:'Public limited company',PTC:'Private limited company',OPC:'One-person company',GOI:'Central government company',SGC:'State government company',NPL:'Non-profit licensed company (Section 8 / former Section 25)',FLC:'Foreign-linked public limited company',FTC:'Foreign-linked private limited company',GAP:'Guarantee / association, public',GAT:'Guarantee / association, private',ULL:'Unlimited liability, public',ULT:'Unlimited liability, private'});
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
const MAX_ENTRIES=5000, MAX_CHARS=1000000;
function entries(text){return String(text).split(/\r\n|\n|\r/).map((raw,i)=>({raw:raw.trim(),line:i+1})).filter(x=>x.raw);}
function check(raw,line=1,currentYear=new Date().getFullYear()){
 const id=String(raw).trim().toUpperCase(), errors=[];
 const r={id,line,kind:'Unknown',valid:false,listing:null,state:null,year:null,companyType:null,industry:null,registration:null,errors};
 const fail=(message)=>errors.push(message);
 if(id.length===0){fail('Enter a CIN or LLPIN.');return r;}
 // An LLPIN-like prefix or 7–8-character value receives LLPIN-specific feedback.
 const llpLike=id.length<=12 && (/^[A-Z]{3}/.test(id)||id.includes('-')||id.length===7||id.length===8);
 const cinLike=!llpLike && (id.length>=13||/^[LU]\d/.test(id));
 if(llpLike){
   r.kind='LLP';
   if(id.length!==8)fail('LLPIN must be 8 characters including the hyphen; received '+id.length+'.');
   if(!/^[A-Z]{3}/.test(id))fail('LLPIN positions 1–3 must be letters A–Z.');
   if(id[3]!=='-')fail('LLPIN position 4 must be a hyphen (-).');
   if(!/^\d{4}$/.test(id.slice(4)))fail('LLPIN positions 5–8 must contain exactly four digits.');
   if(!errors.length){r.valid=true;r.companyType='Limited liability partnership';r.registration=id.slice(4);}
   return r;
 }
 if(cinLike){
   r.kind='Company';
   if(id.length!==21){fail('CIN must contain exactly 21 characters; received '+id.length+'.');return r;}
   const a=id[0],nic=id.slice(1,6),state=id.slice(6,8),year=id.slice(8,12),type=id.slice(12,15),reg=id.slice(15);
   if(a!=='L'&&a!=='U')fail('Position 1 must be L (listed) or U (unlisted).');else r.listing=a==='L'?'Listed':'Unlisted';
   if(!/^\d{5}$/.test(nic))fail('Positions 2–6 (industry code) must be five digits.');else r.industry=nic;
   if(!/^[A-Z]{2}$/.test(state))fail('Positions 7–8 (state code) must be two letters.');else if(!own(states,state))fail('Unrecognized state code "'+state+'" at positions 7–8.');else r.state=states[state];
   if(!/^\d{4}$/.test(year))fail('Positions 9–12 (year) must be four digits.');else if(Number(year)<1||Number(year)>currentYear)fail('Incorporation year '+year+' is outside the range 0001–'+currentYear+'.');else r.year=year;
   if(!/^[A-Z]{3}$/.test(type))fail('Positions 13–15 (company type) must be three letters.');else if(!own(types,type))fail('Unrecognized company type "'+type+'" at positions 13–15.');else r.companyType=types[type];
   if(!/^\d{6}$/.test(reg))fail('Positions 16–21 (registration number) must be six digits.');else r.registration=reg;
   if(a==='L'&&['PTC','OPC','FTC','GAT','ULT'].includes(type))fail('Listed status (L) is inconsistent with a private company type ('+type+').');
   r.valid=errors.length===0;return r;
 }
 fail('Unrecognized identifier. Use a 21-character CIN or an LLPIN like AAA-1234. Received '+id.length+' characters.');
 return r;
}
function batch(text,currentYear){
 if(text.length>MAX_CHARS)throw new Error('Input exceeds 1 million characters. Split it into smaller batches.');
 const rows=entries(text);
 if(rows.length>MAX_ENTRIES)throw new Error('Up to 5,000 identifiers per batch. Split your list and try again.');
 return rows.map(x=>check(x.raw,x.line,currentYear));
}
function csv(rows){
 const headers=['Line','Identifier','Format validity','Entity','Listing','State','Incorporation year','Company type','Industry code','Registration number','Errors'];
 const escape=v=>{let s=String(v??'');if(/^[=+\-@\t\r]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"';};
 return [headers,...rows.map(r=>[r.line,r.id,r.valid?'Valid format':'Invalid',r.kind,r.valid?(r.listing??'Not applicable'):'',r.valid?(r.state??'Not encoded'):'',r.valid?(r.year??'Not encoded'):'',r.valid?r.companyType:'',r.valid?r.industry:'',r.valid?r.registration:'',r.errors.join('; ')])].map(a=>a.map(escape).join(',')).join('\r\n');
}
return {states,types,check,batch,entries,csv,MAX_ENTRIES,MAX_CHARS};
});
