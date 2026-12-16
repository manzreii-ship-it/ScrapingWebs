'use strict';
const APP_VERSION='4.1.2';
const $=id=>document.getElementById(id);
document.documentElement.dataset.appVersion=APP_VERSION;
let records=[], finished=0, active=0, stopped=false, searchRun=0, controller=null, feedResults=[], rssStats={checked:0,active:0,failed:0,received:0,relevant:0,duplicates:0,feedErrors:[]};
const FEEDS=[
['ANTARA Terkini','https://www.antaranews.com/rss/terkini.xml'],['ANTARA Ekonomi','https://www.antaranews.com/rss/ekonomi.xml'],['ANTARA Bisnis','https://www.antaranews.com/rss/ekonomi-bisnis.xml'],['ANTARA Finansial','https://www.antaranews.com/rss/ekonomi-finansial.xml'],['ANTARA Metro','https://www.antaranews.com/rss/metro.xml'],['ANTARA Kriminalitas','https://www.antaranews.com/rss/metro-kriminalitas.xml'],['ANTARA Dunia','https://www.antaranews.com/rss/dunia.xml'],['ANTARA Internasional','https://www.antaranews.com/rss/dunia-internasional.xml'],['ANTARA Tekno','https://www.antaranews.com/rss/tekno.xml'],['ANTARA Hukum','https://www.antaranews.com/rss/hukum.xml'],['ANTARA Politik','https://www.antaranews.com/rss/politik.xml'],['ANTARA Humaniora','https://www.antaranews.com/rss/humaniora.xml'],['ANTARA Warta Bumi','https://www.antaranews.com/rss/warta-bumi.xml'],['ANTARA Top News','https://www.antaranews.com/rss/top-news.xml'],['ANTARA Olahraga','https://www.antaranews.com/rss/olahraga.xml'],['ANTARA Lifestyle','https://www.antaranews.com/rss/lifestyle.xml'],['ANTARA Hiburan','https://www.antaranews.com/rss/hiburan.xml'],
['Kompas','https://www.kompas.com/rss'],['Kompas Nasional','https://nasional.kompas.com/rss'],['Detik','https://rss.detik.com/index.php/detikcom'],['Tempo','https://www.tempo.co/rss'],['CNN Indonesia','https://www.cnnindonesia.com/rss'],['Republika','https://www.republika.co.id/rss'],['CNBC Indonesia','https://www.cnbcindonesia.com/rss'],['Kumparan','https://kumparan.com/feed'],['CNA Indonesia','https://www.cna.id/api/v1/rss-outbound-feed?_format=xml'],
['ANTARA English Latest','https://en.antaranews.com/rss/latest-news.xml'],['ANTARA English World','https://en.antaranews.com/rss/world.xml'],['ANTARA English Business','https://en.antaranews.com/rss/business-investment.xml'],['ANTARA English Current Issue','https://en.antaranews.com/rss/current-issue.xml'],['ANTARA English Explore Indonesia','https://en.antaranews.com/rss/explore-indonesia.xml'],['ANTARA English Articles','https://en.antaranews.com/rss/article.xml'],['ANTARA English Press Release','https://en.antaranews.com/rss/press-release.xml'],
['CNA Asia','https://www.cna.id/api/v1/rss-outbound-feed?_format=xml&category=3346'],['CNA Bisnis','https://www.cna.id/api/v1/rss-outbound-feed?_format=xml&category=3321'],['CNA Singapura','https://www.cna.id/api/v1/rss-outbound-feed?_format=xml&category=3301'],['CNA Olahraga','https://www.cna.id/api/v1/rss-outbound-feed?_format=xml&category=3246'],['CNA Dunia','https://www.cna.id/api/v1/rss-outbound-feed?_format=xml&category=3136'],
['Tribunnews','https://www.tribunnews.com/rss'],['SINDOnews Nasional','https://nasional.sindonews.com/rss'],['Okezone','https://www.okezone.com/rss'],['Kontan Nasional','https://www.kontan.co.id/rss/nasional'],['Kontan Keuangan','https://www.kontan.co.id/rss/keuangan'],['RMOL','https://rmol.id/feed'],['VOI','https://www.voi.id/rss'],['RRI','https://www.rri.co.id/rss'],['Mongabay Indonesia','https://www.mongabay.co.id/feed'],['Media Indonesia','https://mediaindonesia.com/feed'],['Liputan6','https://feed.liputan6.com/rss/news'],['Suara News','https://www.suara.com/rss/news'],['Suara Bisnis','https://www.suara.com/rss/bisnis'],['JawaPos Nasional','https://www.jawapos.com/nasional/rss'],['Detik Berita','https://news.detik.com/berita/rss'],['Detik Finance','https://finance.detik.com/rss'],['CNN Indonesia Nasional','https://www.cnnindonesia.com/nasional/rss'],['CNN Indonesia Ekonomi','https://www.cnnindonesia.com/ekonomi/rss'],['CNBC Indonesia News','https://www.cnbcindonesia.com/news/rss'],['CNBC Indonesia Market','https://www.cnbcindonesia.com/market/rss'],
['BBC News Indonesia','https://feeds.bbci.co.uk/indonesia/rss.xml'],['VIVA News','https://www.viva.co.id/rss'],
['Tribun Jabar','https://jabar.tribunnews.com/rss'],['Tribun Jateng','https://jateng.tribunnews.com/rss'],['Tribun Jatim','https://jatim.tribunnews.com/rss'],['Tribun Medan','https://medan.tribunnews.com/rss'],['Tribun Sumsel','https://sumsel.tribunnews.com/rss'],['Tribun Papua','https://papua.tribunnews.com/rss'],['Tribun Jogja','https://jogja.tribunnews.com/rss'],
['ANTARA Nusantara','https://www.antaranews.com/rss/nusantara.xml'],['ANTARA Papua','https://www.antaranews.com/rss/nusantara-papua.xml'],['ANTARA Aceh','https://www.antaranews.com/rss/nusantara-aceh.xml'],['ANTARA Bali','https://www.antaranews.com/rss/nusantara-bali.xml']
];
// Semantic topic dictionaries: a query can match related events even when its literal word is absent.
const ALIASES={
 mbg:['mbg','makan bergizi gratis','program makan bergizi gratis','dapur mbg','sppg','makanan bergizi','nutrisi sekolah'],
 'makan bergizi gratis':['mbg','makan bergizi gratis','program mbg','dapur mbg','sppg','makanan bergizi'],
 papua:['papua','papua pegunungan','papua barat','papua selatan','papua tengah','papua barat daya','wamena','jayapura','manokwari','konflik papua'],
 conflict:['conflict','konflik','war','perang','kekerasan','violence','pembunuhan','dibunuh','dugaan pembunuhan','tewas','penembakan','penusukan','penganiayaan','penyerangan','serangan','bentrok','bentrokan','kerusuhan','tawuran','penculikan','penyanderaan','sandera','kelompok kriminal bersenjata','kkb','opm','separatis','konflik bersenjata','konflik sosial','konflik antarwarga','konflik antarkelompok','armed clash','shooting','murder','killing','kidnapping','hostage','riot','clash','russia ukraine war','israel palestine conflict','gaza conflict','invasion','ceasefire'],
 konflik:['conflict','konflik','war','perang','kekerasan','violence','pembunuhan','tewas','penembakan','penusukan','penganiayaan','penyerangan','bentrok','bentrokan','kerusuhan','tawuran','penculikan','penyanderaan','kkb','opm','kelompok kriminal bersenjata','separatis','konflik sosial','konflik bersenjata','murder','killing','shooting','kidnapping','hostage','riot','clash','gencatan senjata'],
 war:['war','wars','perang','warfare','armed conflict','military conflict','invasion','hostilities'],perang:['war','wars','perang','warfare','armed conflict','military conflict','invasion','hostilities'],
 education:['education','educational','pendidikan'],pendidikan:['education','educational','pendidikan'],school:['school','schools','sekolah'],sekolah:['school','schools','sekolah'],
 economy:['economy','economic','ekonomi'],ekonomi:['economy','economic','ekonomi'],health:['health','kesehatan'],kesehatan:['health','kesehatan'],
 russia:['russia','russian','rusia'],rusia:['russia','russian','rusia'],ukraine:['ukraine','ukrainian','ukraina'],ukraina:['ukraine','ukrainian','ukraina'],
 technology:['technology','teknologi'],teknologi:['technology','teknologi'],politics:['politics','political','politik'],politik:['politics','political','politik'],
 flood:['flood','floods','flooding','banjir'],banjir:['flood','floods','flooding','banjir'],climate:['climate','iklim'],iklim:['climate','iklim'],
 environment:['environment','lingkungan'],lingkungan:['environment','lingkungan'],crime:['crime','criminal','kriminal','kejahatan'],kriminal:['crime','criminal','kriminal','kejahatan'],earthquake:['earthquake','gempa'],gempa:['earthquake','gempa']
};
const QUERY_VARIANTS={
 mbg:['Makan Bergizi Gratis','program MBG','dapur MBG','SPPG'],papua:['Papua Pegunungan','Papua Barat','Wamena','Jayapura','konflik Papua'],
 conflict:['pembunuhan','penembakan','penusukan','bentrok','kerusuhan','KKB Papua','OPM Papua','kelompok kriminal bersenjata','penculikan','penyanderaan','kekerasan','Russia Ukraine war','Israel Gaza conflict'],
 konflik:['pembunuhan','penembakan','bentrok','kerusuhan','KKB Papua','OPM Papua','penculikan','penyanderaan','kekerasan','perang','konflik bersenjata'],
 war:['armed conflict','military conflict','perang','konflik'],perang:['armed conflict','military conflict','war','konflik']
};
function norm(s){return String(s||'').normalize('NFKD').toLowerCase().replace(/https?:\/\/doi\.org\//g,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim()}
function groupsFor(q){const raw=norm(q);if(ALIASES[raw])return [new Set(ALIASES[raw])];return raw.split(' ').filter(Boolean).map(t=>new Set(ALIASES[t]||[t]))}
function queryVariants(q){const base=norm(q),tokens=base.split(' ').filter(Boolean),variants=[q];for(const token of tokens){for(const v of QUERY_VARIANTS[token]||[]){if(!variants.some(x=>norm(x)===norm(v)))variants.push(v)}}return variants.slice(0,6)}
function phrasePresent(haystack,phrase){const h=' '+norm(haystack)+' ',p=' '+norm(phrase)+' ';return h.includes(p)}
function matchScore(q,title,body=''){
 const t=norm(title), b=norm(body), all=' '+t+' '+b+' ';
 const has=(text,terms)=>terms.some(term=>phrasePresent(text,term));
 const topic=norm(q);
 if(['conflict','konflik','war','perang','geopolitik'].includes(topic)){
  // Broad current-affairs conflict category: armed conflict, political violence,
  // violent crime, communal clashes and insurgency-related reporting.
  const incident=['pembunuhan','dibunuh','dugaan pembunuhan','murder','murdered','killing','killed','tewas','penembakan','ditembak','shooting','penusukan','ditikam','stabbing','penganiayaan','dianiaya','penyerangan','diserang','serangan','bentrok','bentrokan','clash','clashes','kerusuhan','riot','tawuran','penculikan','diculik','kidnapping','penyanderaan','disandera','hostage','sandera','kekerasan','violence','armed attack','serangan bersenjata','konflik bersenjata','konflik sosial','konflik antarwarga','konflik antarkelompok','kelompok kriminal bersenjata','kkb','opm','separatis','milisi','armed group','armed groups','perang','war','invasion','invasi','gencatan senjata','ceasefire','military clashes'];
  const actors=['papua','papua pegunungan','papua barat','wamena','jayapura','manokwari','kkb','opm','kelompok kriminal bersenjata','rusia','russia','ukraina','ukraine','israel','palestina','palestine','gaza','hamas','iran','lebanon','yaman','sudan','myanmar','nato','militer','military','polisi','police','warga','masyarakat','kelompok bersenjata','separatis'];
  const exclusions=['perang air','water war','perang topat','perang makanan','food fight','perang bantal','perang harga','perang dagang','perang komentar','war of words','konflik lahan','sengketa lahan','konflik jadwal','konflik kepentingan bisnis'];
  if(has(all,exclusions)) return 0;
  const incidentTitle=has(t,incident), incidentBody=has(b,incident), actor=has(all,actors);
  // Strong incident in title is sufficient; body-only incident needs a clear actor/place/context.
  if(incidentTitle) return 9+(actor?2:0);
  if(incidentBody&&actor) return 6;
  // Geopolitical / insurgency reporting often uses different wording than the query.
  if(has(all,['kkb','opm','kelompok kriminal bersenjata','separatis','kelompok bersenjata'])&&has(all,['papua','wamena','jayapura','pegunungan','aparat','polisi','militer','warga'])) return 8;
  return 0;
 }
 if(['papua'].includes(topic)){
  const places=['papua','papua pegunungan','papua barat','papua selatan','papua tengah','papua barat daya','wamena','jayapura','manokwari','merauke','timika','sorong','nabire'];
  return has(t,places)?8:(has(all,places)?4:0);
 }
 if(['mbg','makan bergizi gratis'].includes(topic)){
  const terms=['makan bergizi gratis','program mbg','mbg','sppg','dapur mbg','makanan bergizi gratis'];
  return has(t,terms)?9:(has(all,terms)?5:0);
 }
 const groups=groupsFor(q), scoreText=' '+t+' '+b+' ';let score=0;
 for(const g of groups){let found=false;for(const term of g){if(phrasePresent(t,term)){score+=4;found=true;break}if(phrasePresent(scoreText,term)){score+=2;found=true;break}}if(!found)return 0}
 return score;
}
function canonicalKey(x){let raw=x.doi||x.guid||x.url||x.title||'';try{if(/^https?:/i.test(raw)){const u=new URL(raw);u.hash='';for(const k of [...u.searchParams.keys()])if(/^(utm_|fbclid|gclid|mc_cid|mc_eid|ref|source)/i.test(k))u.searchParams.delete(k);u.hostname=u.hostname.toLowerCase();raw=u.hostname.replace(/^www\./,'')+u.pathname.replace(/\/$/,'')+u.search}}catch{}return norm(raw)}
function titleSimilarity(a,b){const A=new Set(norm(a).split(' ').filter(w=>w.length>2)),B=new Set(norm(b).split(' ').filter(w=>w.length>2));if(!A.size||!B.size)return 0;let n=0;for(const w of A)if(B.has(w))n++;return n/(A.size+B.size-n)}
function diagnostic(msg,run){if(run!==searchRun)return;const d=document.createElement('div');d.className='notice';d.textContent=msg;$('results').append(d)}
function updateCounts(){$('done').textContent=finished+'/3';$('active').textContent=active}
function setSource(id,state,label){const e=$(id);e.className=state;e.querySelector('i').textContent=label}
function addCard(x,run){if(run!==searchRun)return;const key=canonicalKey(x);if(!key||records.some(r=>r._key===key))return false;x._key=key;records.push(x);return true}
function renderResults(run){if(run!==searchRun)return;const root=$('results');root.innerHTML='';const groups=[['BERITA',records.filter(x=>x.kind==='news')],['ARTIKEL ILMIAH — CROSSREF & OPENALEX',records.filter(x=>x.kind==='paper')]];for(const [label,list] of groups){if(!list.length)continue;const h=document.createElement('h2');h.className='result-group-title';h.textContent=label+' ('+list.length+')';root.append(h);for(const x of list){const c=document.createElement('article');c.className='card';const m=document.createElement('div');m.className='meta';m.textContent=x.source+(x.year?' · '+x.year:'')+(x.doi?' · DOI '+x.doi:'');const title=document.createElement('h3');title.textContent=x.title||'Tanpa judul';const p=document.createElement('p');p.textContent=x.abstract||x.summary||'Metadata tersedia pada sumber asli.';const a=document.createElement('a');a.href=x.url;a.target='_blank';a.rel='noopener noreferrer';a.textContent='BUKA SUMBER ASLI ↗';c.append(m,title,p,a);root.append(c)}}$('total').textContent=records.length;$('hint').textContent=records.length+' hasil unik; target diterapkan terpisah untuk berita RSS dan metadata ilmiah.';$('export').disabled=!records.length}
async function fetchJson(url,timeout=15000){const local=new AbortController(),timer=setTimeout(()=>local.abort(),timeout),abort=()=>local.abort();controller.signal.addEventListener('abort',abort,{once:true});try{const r=await fetch(url,{signal:local.signal,cache:'no-store'});if(!r.ok)throw Error('HTTP '+r.status);return await r.json()}finally{clearTimeout(timer);controller.signal.removeEventListener('abort',abort)}}
async function crossref(q,limit,run){const variants=queryVariants(q);const batches=await Promise.all(variants.map(async term=>{const url='https://api.crossref.org/works?query='+encodeURIComponent(term)+'&rows=100&select=title,URL,DOI,published,abstract,author,container-title';const j=await fetchJson(url);return j.message?.items||[]}));let received=0,matched=0;const out=[],seen=new Set();for(const batch of batches)for(const x of batch){if(run!==searchRun||stopped)return out;received++;const title=x.title?.[0]||'',abstract=String(x.abstract||'').replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim();const score=matchScore(q,title,abstract);if(!score)continue;const url=x.URL||(x.DOI?'https://doi.org/'+x.DOI:'');if(!url)continue;const item={kind:'paper',source:'Crossref',title,url,doi:x.DOI||'',year:x.published?.['date-parts']?.[0]?.join('-')||'',authors:(x.author||[]).map(a=>[a.given,a.family].filter(Boolean).join(' ')).join('; '),journal:x['container-title']?.[0]||'',abstract:abstract.slice(0,900),_score:score};const key=canonicalKey(item);if(!key||seen.has(key))continue;seen.add(key);matched++;out.push(item)}diagnostic('CROSSREF: '+received+' metadata diperiksa dari '+variants.length+' variasi kata kunci; '+matched+' cocok setelah filter relevansi.',run);return out}
async function openalex(q,limit,run){const variants=queryVariants(q);const batches=await Promise.all(variants.map(async term=>{const url='https://api.openalex.org/works?search='+encodeURIComponent(term)+'&per-page=100';const j=await fetchJson(url);return j.results||[]}));let received=0,matched=0;const out=[],seen=new Set();for(const batch of batches)for(const x of batch){if(run!==searchRun||stopped)return out;received++;let abstract='';if(x.abstract_inverted_index){const words=[];for(const [w,pos] of Object.entries(x.abstract_inverted_index))for(const p of pos)words[p]=w;abstract=words.filter(Boolean).join(' ')}const title=x.title||'',score=matchScore(q,title,abstract);if(!score)continue;const url=x.primary_location?.landing_page_url||x.doi||x.id;if(!url)continue;const item={kind:'paper',source:'OpenAlex',title,url,doi:(x.doi||'').replace('https://doi.org/',''),year:x.publication_year||'',authors:(x.authorships||[]).map(a=>a.author?.display_name).filter(Boolean).join('; '),journal:x.primary_location?.source?.display_name||'',abstract:abstract.slice(0,900),_score:score};const key=canonicalKey(item);if(!key||seen.has(key))continue;seen.add(key);matched++;out.push(item)}diagnostic('OPENALEX: '+received+' metadata diperiksa dari '+variants.length+' variasi kata kunci; '+matched+' cocok setelah filter relevansi.',run);return out}
function parseFeed(xml){const doc=new DOMParser().parseFromString(xml,'text/xml');if(doc.querySelector('parsererror'))throw Error('XML tidak valid');const nodes=[...doc.getElementsByTagName('item'),...doc.getElementsByTagName('entry')];return nodes.map(node=>{const pick=names=>{for(const n of names){const e=node.getElementsByTagName(n)[0]||node.getElementsByTagNameNS('*',n)[0];if(e?.textContent)return e.textContent.trim()}return ''};const ln=node.getElementsByTagName('link')[0];return{title:pick(['title']),link:ln?.textContent?.trim()||ln?.getAttribute?.('href')||pick(['guid','id']),guid:pick(['guid','id']),pubDate:pick(['pubDate','published','updated','date']),description:pick(['description','summary','content:encoded','content'])}}).filter(x=>x.title&&x.link)}
async function timedFetch(url,ms,run){const c=new AbortController(),timer=setTimeout(()=>c.abort(),ms);const abort=()=>c.abort();controller.signal.addEventListener('abort',abort,{once:true});try{return await fetch(url,{signal:c.signal,cache:'no-store'})}finally{clearTimeout(timer);controller.signal.removeEventListener('abort',abort)}}
async function getFeed(feed,run){
 const key='indodata-rss-v412:'+feed, failKey='indodata-rss-fail-v412:'+feed;
 try{const c=JSON.parse(sessionStorage.getItem(key)||'null');if(c&&Date.now()-c.time<30*60*1000&&Array.isArray(c.items))return{items:c.items,cached:true}}catch{}
 try{const f=JSON.parse(sessionStorage.getItem(failKey)||'null');if(f&&Date.now()-f.time<90*1000)throw Error('Cooldown kegagalan sementara: '+(f.error||'gateway gagal'))}catch(e){if(String(e.message||'').startsWith('Cooldown'))throw e}
 const gateways=[
  {name:'AllOrigins',url:'https://api.allorigins.win/raw?url='+encodeURIComponent(feed)},
  {name:'rss2json',url:'https://api.rss2json.com/v1/api.json?rss_url='+encodeURIComponent(feed)}
 ];
 const attempts=gateways.map(async g=>{
  const r=await timedFetch(g.url,5000,run);if(!r.ok)throw Error(g.name+' HTTP '+r.status);
  let items;
  if(g.name==='AllOrigins')items=parseFeed(await r.text());
  else{const d=await r.json();if(d.status!=='ok')throw Error(d.message||'RSS2JSON gagal');items=(d.items||[]).map(x=>({title:x.title,link:x.link,guid:x.guid||x.id||'',pubDate:x.pubDate,description:x.description||x.content||''})).filter(x=>x.title&&x.link)}
  if(!items.length)throw Error(g.name+': feed kosong');return{items,gateway:g.name};
 });
 try{
  const result=await Promise.any(attempts);if(run!==searchRun||stopped)throw Error('Dihentikan');
  try{sessionStorage.setItem(key,JSON.stringify({time:Date.now(),items:result.items}));sessionStorage.removeItem(failKey)}catch{}
  return{...result,cached:false};
 }catch(e){const msg=e.errors?e.errors.map(x=>x.message).join(' | '):e.message;try{sessionStorage.setItem(failKey,JSON.stringify({time:Date.now(),error:msg}))}catch{}throw Error(msg||'Semua gateway RSS gagal')}
}

async function newsRss(q,run,limit){
 const feeds=FEEDS.filter((f,i,a)=>a.findIndex(x=>x[1]===f[1])===i);
 // Search the most likely sections first; if the quota is not met, continue through every remaining feed.
 const topic=String(q||'').toLowerCase();
 const priority={
  conflict:['kriminalitas','kriminal','hukum','papua','nusantara','dunia','internasional','world','politik','terkini','top news','nasional'],
  perang:['dunia','internasional','world','politik','terkini','top news'],
  war:['dunia','internasional','world','politik','terkini','top news'],
  papua:['papua','nusantara','regional','nasional','terkini','top news'],
  mbg:['nasional','humaniora','ekonomi','bisnis','terkini','top news'],
  'makan bergizi gratis':['nasional','humaniora','ekonomi','bisnis','terkini','top news'],
  sekolah:['pendidikan','nasional','humaniora','terkini','top news'],
  pendidikan:['pendidikan','nasional','humaniora','terkini','top news']
 };
 const key=Object.keys(priority).find(k=>topic.includes(k));
 const preferred=key?priority[key]:[];
 const ordered=feeds.map((f,i)=>({f,i,score:preferred.reduce((n,k)=>n+(f[0].toLowerCase().includes(k)?1:0),0)}))
  .sort((a,b)=>b.score-a.score||a.i-b.i).map(x=>x.f);
 let received=0,failed=0,succeeded=0,relevant=0;
 const candidates=[],errors=[];feedResults=[];
 rssStats={checked:0,active:0,failed:0,received:0,relevant:0,duplicates:0,feedErrors:[]};
 for(const id of ['rss-checked','rss-ok','rss-failed','rss-relevant','rss-duplicates'])$(id).textContent='0';
 function uniqueCandidates(){
  const unique=[],seenUrl=new Set(),seenGuid=new Set();
  for(const x of candidates){
   const urlKey=canonicalKey({...x,guid:'',doi:''}),guidKey=norm(x.guid||'');
   if(!urlKey)continue;
   if(seenUrl.has(urlKey)||(guidKey&&seenGuid.has(guidKey))||unique.some(y=>titleSimilarity(x.title,y.title)>=0.86)){continue}
   seenUrl.add(urlKey);if(guidKey)seenGuid.add(guidKey);unique.push(x);
  }
  unique.sort((a,b)=>b._score-a._score||Date.parse(b.year||0)-Date.parse(a.year||0));
  return unique;
 }
 function paint(){
  $('rss-checked').textContent=rssStats.checked+'/'+feeds.length;
  $('rss-ok').textContent=succeeded;$('rss-failed').textContent=failed;
  $('rss-relevant').textContent=rssStats.relevant;$('rss-duplicates').textContent=rssStats.duplicates;
 }
 // Process concurrent waves. Stop as soon as the requested number of unique,
 // relevant stories is reached; otherwise continue until every available feed is checked.
 const batchSize=16;
 for(let offset=0;offset<ordered.length&&run===searchRun&&!stopped;offset+=batchSize){
  const batch=ordered.slice(offset,offset+batchSize);
  rssStats.active=batch.length;paint();
  await Promise.all(batch.map(async feed=>{
   try{
    const result=await getFeed(feed[1],run);succeeded++;received+=result.items.length;
    feedResults.push({source:feed[0],url:feed[1],status:'BERHASIL',items:result.items.length,gateway:result.gateway||'CACHE'});
    for(const item of result.items){
     const body=String(item.description||'').replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim();
     const score=matchScore(q,item.title,body);
     if(score){relevant++;candidates.push({kind:'news',source:feed[0],title:item.title,url:item.link,guid:item.guid||'',year:item.pubDate||'',summary:body.slice(0,900),_score:score})}
    }
   }catch(e){
    if(run===searchRun&&!stopped){failed++;errors.push({source:feed[0],url:feed[1],error:e.message});feedResults.push({source:feed[0],url:feed[1],status:'GAGAL',error:e.message})}
   }finally{
    if(run===searchRun){rssStats.checked++;rssStats.received=received;rssStats.failed=failed;rssStats.feedErrors=errors;}
   }
  }));
  rssStats.active=0;
  if(run!==searchRun||stopped)break;
  const current=uniqueCandidates();
  rssStats.relevant=current.length;
  rssStats.duplicates=Math.max(0,candidates.length-current.length);
  paint();
  if(current.length>=limit)break;
 }
 if(run!==searchRun||stopped)return{items:[],received,failed,succeeded,checked:rssStats.checked,errors,feedResults};
 const unique=uniqueCandidates();
 rssStats.relevant=unique.length;
 rssStats.duplicates=Math.max(0,candidates.length-unique.length);paint();
 diagnostic('BERITA RSS: '+rssStats.checked+'/'+feeds.length+' feed diperiksa; '+succeeded+' berhasil; '+failed+' gagal; '+received+' item diterima; '+relevant+' cocok sebelum deduplikasi; '+rssStats.duplicates+' duplikat; '+unique.length+' berita unik relevan. Target berita khusus: '+limit+'. '+(unique.length>=limit?'Target tercapai, pemeriksaan RSS dihentikan lebih awal.':'Semua feed telah diperiksa; hasil yang tersedia ditampilkan.'),run);
 return{items:unique.slice(0,limit),received,failed,succeeded,checked:rssStats.checked,duplicates:rssStats.duplicates,relevant:unique.length,errors,feedResults};
}
function selectGlobal(papers,news,limit){return [...news.slice(0,limit),...papers.slice(0,limit)]}

async function job(id,label,fn,q,run){active++;updateCounts();setSource(id,'running','MENCARI');try{return await fn(q,run)}catch(e){if(run===searchRun&&!stopped){setSource(id,'error','GAGAL');diagnostic(label+' gagal: '+e.message,run)}return id==='s-news'?{items:[]} : []}finally{if(run===searchRun){active--;finished++;updateCounts();if($(id))setSource(id,$(id).className==='error'?'error':'done',$(id).className==='error'?'GAGAL':'SELESAI')}}}
$('form').addEventListener('submit',async e=>{e.preventDefault();if(controller)controller.abort();controller=new AbortController();const run=++searchRun;stopped=false;feedResults=[];records=[];finished=0;active=0;$('results').innerHTML='';$('total').textContent='0';$('done').textContent='0/3';$('active').textContent='0';$('hint').textContent='Mengumpulkan dan memeriksa hasil…';$('export').disabled=true;$('go').disabled=true;$('stop').disabled=false;$('status').textContent='Mencari metadata ilmiah dan berita RSS dengan kuota terpisah…';for(const id of ['s-crossref','s-openalex','s-news'])setSource(id,'','MENUNGGU');const q=$('q').value.trim(),limit=Math.max(1,Math.min(50,Number($('limit').value)||20));try{const [cr,oa,nw]=await Promise.all([job('s-crossref','Crossref',(query,currentRun)=>crossref(query,limit,currentRun),q,run),job('s-openalex','OpenAlex',(query,currentRun)=>openalex(query,limit,currentRun),q,run),job('s-news','RSS',(query,currentRun)=>newsRss(query,currentRun,limit),q,run)]);if(run!==searchRun)return;if(stopped){$('status').textContent='Pencarian dihentikan.';return}const papers=[...(Array.isArray(cr)?cr:[]),...(Array.isArray(oa)?oa:[])];const paperSeen=new Set();const uniquePapers=papers.filter(x=>{const k=canonicalKey(x);if(!k||paperSeen.has(k))return false;paperSeen.add(k);return true});const selected=selectGlobal(uniquePapers,nw?.items||[],limit);records=selected;renderResults(run);if(nw?.feedResults){const box=document.createElement('details');box.className='notice';const summary=document.createElement('summary');summary.textContent='LAPORAN RSS PER FEED ('+nw.feedResults.length+'/'+FEEDS.length+' diperiksa)';box.append(summary);for(const f of nw.feedResults){const row=document.createElement('p');row.textContent=(f.status==='BERHASIL'?'✓ ':'✕ ')+f.source+' — '+f.status+(f.items!==undefined?' · '+f.items+' item':' · '+f.error)+' · '+f.url;box.append(row)}$('results').append(box)}diagnostic('SELESAI: target per kategori '+limit+'. Berita RSS: '+(nw?.items?.length||0)+'/'+limit+'; metadata ilmiah gabungan Crossref+OpenAlex: '+uniquePapers.length+'/'+limit+'. Kuota berita tidak diambil oleh artikel ilmiah.',run);$('status').textContent='Pencarian selesai.'}finally{if(run===searchRun){$('go').disabled=false;$('stop').disabled=true;if(!records.length)$('hint').textContent='Tidak ada hasil yang cocok. Coba kata kunci lain.'}}});
$('stop').addEventListener('click',()=>{stopped=true;if(controller)controller.abort();$('stop').disabled=true;$('status').textContent='Menghentikan pencarian…'});
$('export').addEventListener('click',()=>{if(!records.length)return;const rows=records.map(({_key,_score,kind,...r})=>({'Kategori':kind==='news'?'Berita':'Artikel ilmiah','Sumber':r.source,'Judul':r.title,'Penulis':r.authors||'','Jurnal/Media':r.journal||'','Tanggal/Tahun':r.year||'','DOI':r.doi||'','Abstrak/Ringkasan':r.abstract||r.summary||'','URL':r.url||''}));if(window.XLSX){const ws=XLSX.utils.json_to_sheet(rows);const wb=XLSX.utils.book_new();XLSX.utils.book_append_sheet(wb,ws,'Hasil');XLSX.writeFile(wb,'IndoData_Hasil_Pencarian.xlsx')}else{const cols=Object.keys(rows[0]);const csv=[cols,...rows.map(r=>cols.map(c=>r[c]??''))].map(row=>row.map(v=>'"'+String(v).replace(/"/g,'""')+'"').join(',')).join('\r\n');const blob=new Blob(['\ufeff'+csv],{type:'text/csv;charset=utf-8'}),a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='IndoData_Hasil_Pencarian.csv';a.click();URL.revokeObjectURL(a.href)}});
