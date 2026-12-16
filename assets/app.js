const APP_VERSION='3.6.0';
const $=id=>document.getElementById(id);
document.documentElement.dataset.appVersion=APP_VERSION;
let stopped=false, records=[], finished=0, active=0;
function setSource(id,state,label){const e=$(id);e.className=state;e.querySelector('i').textContent=label}
function normalize(s){return (s||'').toLowerCase().replace(/https?:\/\/doi.org\//g,'').replace(/[^a-z0-9]+/g,' ').trim()}
const QUERY_ALIASES={
 conflict:['conflict','conflicts','konflik'], konflik:['conflict','conflicts','konflik'],
 russia:['russia','russian','rusia'], russian:['russia','russian','rusia'], rusia:['russia','russian','rusia'],
 ukraine:['ukraine','ukrainian','ukraina'], ukraina:['ukraine','ukrainian','ukraina'],
 war:['war','wars','perang'], perang:['war','wars','perang'],
 education:['education','educational','pendidikan'], pendidikan:['education','educational','pendidikan'],
 economy:['economy','economic','ekonomi','perekonomian'], ekonomi:['economy','economic','ekonomi','perekonomian'],
 health:['health','healthy','kesehatan'], kesehatan:['health','healthy','kesehatan'],
 climate:['climate','iklim'], iklim:['climate','iklim'],
 environment:['environment','environmental','lingkungan'], lingkungan:['environment','environmental','lingkungan'],
 technology:['technology','technological','teknologi'], teknologi:['technology','technological','teknologi'],
 politics:['politics','political','politik'], politik:['politics','political','politik'],
 school:['school','schools','sekolah'], sekolah:['school','schools','sekolah'],
 flood:['flood','floods','flooding','banjir'], banjir:['flood','floods','flooding','banjir']
};
function matchesQueryText(q,title,abstract=''){
 const groups=normalize(q).split(' ').filter(Boolean).map(t=>new Set(QUERY_ALIASES[t]||[t]));
 const haystack=new Set(normalize((title||'')+' '+(abstract||'')).split(' ').filter(Boolean));
 return groups.length>0 && groups.every(group=>[...group].some(term=>haystack.has(term)));
}
function addDiagnostic(message){
 const d=document.createElement('div');d.className='notice';d.style.cssText='margin:14px 0;padding:14px;border:1px solid #344255;border-radius:12px;line-height:1.6';d.textContent=message;$('results').prepend(d);
}
function add(x){
 const key=normalize(x.doi)||normalize(x.url)||normalize(x.title);
 if(!key||records.some(r=>r._key===key))return;
 x._key=key;records.push(x);$('total').textContent=records.length;$('export').disabled=false;
 const c=document.createElement('article');c.className='card';
 const m=document.createElement('div');m.className='meta';m.textContent=x.source+(x.year?' · '+x.year:'')+(x.doi?' · DOI '+x.doi:'');
 const h=document.createElement('h3');h.textContent=x.title;
 const p=document.createElement('p');p.textContent=x.abstract||x.summary||'Metadata tersedia pada sumber asli.';
 const a=document.createElement('a');a.href=x.url;a.target='_blank';a.rel='noopener noreferrer';a.textContent='BUKA SUMBER ASLI ↗';
 c.append(m,h,p,a);$('results').append(c);
}
function updateCounts(){ $('done').textContent=finished+'/3'; $('active').textContent=active; }
async function crossref(q,n){
 const requestCount=Math.min(100,Math.max(n*5,n));
 const u='https://api.crossref.org/works?query='+encodeURIComponent(q)+'&rows='+requestCount+'&select=title,URL,DOI,published,abstract,author,container-title';
 const r=await fetch(u);if(!r.ok)throw Error('HTTP '+r.status);const j=await r.json();
 let received=0,matched=0,shown=0;
 for(const x of j.message.items||[]){
  if(stopped)return;received++;
  const title=x.title?.[0],abstract=(x.abstract||'').replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim();
  if(!title||!matchesQueryText(q,title,abstract))continue;
  const url=x.URL||(x.DOI?'https://doi.org/'+x.DOI:'');if(!url)continue;
  matched++;if(shown>=n)continue;shown++;
  add({source:'Crossref',title,url,doi:x.DOI||'',year:x.published?.['date-parts']?.[0]?.join('-')||'',authors:(x.author||[]).map(a=>[a.given,a.family].filter(Boolean).join(' ')).join('; '),journal:x['container-title']?.[0]||'',abstract:abstract.slice(0,900)});
 }
 addDiagnostic('CROSSREF: '+received+' metadata diterima; '+matched+' relevan dengan kata kunci "'+q+'"; '+shown+' ditampilkan. Hasil yang tidak cocok disaring.');
}
async function openalex(q,n){
 const requestCount=Math.min(100,Math.max(n*5,n));
 const u='https://api.openalex.org/works?search='+encodeURIComponent(q)+'&per-page='+requestCount;
 const r=await fetch(u);if(!r.ok)throw Error('HTTP '+r.status);const j=await r.json();
 let received=0,matched=0,shown=0;
 for(const x of j.results||[]){
  if(stopped)return;received++;
  const inv=x.abstract_inverted_index;let abstract='';
  if(inv){const words=[];for(const [w,positions] of Object.entries(inv))for(const pos of positions)words[pos]=w;abstract=words.filter(Boolean).join(' ')}
  if(!x.title||!matchesQueryText(q,x.title,abstract))continue;
  const url=x.primary_location?.landing_page_url||x.doi||x.id;if(!url)continue;
  matched++;if(shown>=n)continue;shown++;
  add({source:'OpenAlex',title:x.title,url,doi:(x.doi||'').replace('https://doi.org/',''),year:x.publication_year||'',authors:(x.authorships||[]).map(a=>a.author?.display_name).filter(Boolean).join('; '),journal:x.primary_location?.source?.display_name||'',abstract:abstract.slice(0,900)});
 }
 addDiagnostic('OPENALEX: '+received+' metadata diterima; '+matched+' relevan dengan kata kunci "'+q+'"; '+shown+' ditampilkan. Hasil yang tidak cocok disaring.');
}
async function newsRss(q,n){
// Strict bilingual matching: expand only direct translations/inflections.
// Do NOT expand a country into related countries, or a broad topic into loosely
// associated concepts. This prevents unrelated headlines (e.g. Huawei devices)
// from matching a search for "Conflict".
const DIRECT_NEWS_ALIASES = {
 conflict:['conflict','conflicts','konflik'],
 war:['war','wars','perang'],
 banjir:['banjir','flood','floods','flooding'],
 flood:['banjir','flood','floods','flooding'],
 economy:['economy','economic','ekonomi','perekonomian'],
 ekonomi:['economy','economic','ekonomi','perekonomian'],
 school:['school','schools','sekolah'],
 sekolah:['school','schools','sekolah'],
 education:['education','pendidikan'],
 pendidikan:['education','pendidikan'],
 politics:['politics','political','politik'],
 politik:['politics','political','politik'],
 earthquake:['earthquake','gempa','gempa bumi'],
 gempa:['earthquake','gempa','gempa bumi'],
 fire:['fire','fires','kebakaran'],
 kebakaran:['fire','fires','kebakaran'],
 health:['health','kesehatan'],
 kesehatan:['health','kesehatan'],
 technology:['technology','teknologi'],
 teknologi:['technology','teknologi'],
 environment:['environment','lingkungan'],
 lingkungan:['environment','lingkungan'],
 crime:['crime','criminal','kriminal','kriminalitas','kejahatan'],
 kriminal:['crime','criminal','kriminal','kriminalitas','kejahatan'],
 transport:['transport','transportation','transportasi'],
 transportasi:['transport','transportation','transportasi'],
 russia:['russia','russian','rusia'],
 russian:['russia','russian','rusia'],
 rusia:['russia','russian','rusia'],
 ukraine:['ukraine','ukrainian','ukraina'],
 ukraina:['ukraine','ukrainian','ukraina'],
 israel:['israel','israeli'],
 palestine:['palestine','palestinian','palestina'],
 palestina:['palestine','palestinian','palestina'],
 america:['america','american','amerika'],
 amerika:['america','american','amerika'],
 china:['china','chinese','tiongkok','cina'],
 tiongkok:['china','chinese','tiongkok','cina'],
 iran:['iran','iranian'],
 yemen:['yemen','yemeni','yaman'],
 yaman:['yemen','yemeni','yaman'],
 indonesia:['indonesia','indonesian']
};
function expandNewsTerms(query){
 const tokens=normalize(query).split(' ').filter(Boolean);
 return tokens.map(token=>new Set(DIRECT_NEWS_ALIASES[token]||[token]));
}
function titleMatchesQuery(title, termGroups){
 const titleTokens=new Set(normalize(title).split(' ').filter(Boolean));
 // Every meaningful query word/concept must appear in the headline, using
 // only direct language equivalents. Descriptions alone cannot qualify a story.
 return termGroups.length>0 && termGroups.every(group=>
  [...group].some(term=>titleTokens.has(term))
 );
}
function scoreNewsTitle(title, termGroups){
 const titleTokens=new Set(normalize(title).split(' ').filter(Boolean));
 return termGroups.reduce((score,group)=>score+([...group].some(term=>titleTokens.has(term))?10:0),0);
}
 // Multi-publisher public RSS directory. RSS remains latest-feed data, not a full archive.
 // Some publishers may change or disable endpoints; every feed is tracked independently.
 const feeds=[
  // ANTARA official RSS category feeds
  ['ANTARA Terkini','https://www.antaranews.com/rss/terkini.xml'],
  ['ANTARA Ekonomi','https://www.antaranews.com/rss/ekonomi.xml'],
  ['ANTARA Bisnis','https://www.antaranews.com/rss/ekonomi-bisnis.xml'],
  ['ANTARA Finansial','https://www.antaranews.com/rss/ekonomi-finansial.xml'],
  ['ANTARA Metro','https://www.antaranews.com/rss/metro.xml'],
  ['ANTARA Kriminalitas','https://www.antaranews.com/rss/metro-kriminalitas.xml'],
  ['ANTARA Dunia','https://www.antaranews.com/rss/dunia.xml'],
  ['ANTARA Internasional','https://www.antaranews.com/rss/dunia-internasional.xml'],
  ['ANTARA Tekno','https://www.antaranews.com/rss/tekno.xml'],
  ['ANTARA Hukum','https://www.antaranews.com/rss/hukum.xml'],
  ['ANTARA Politik','https://www.antaranews.com/rss/politik.xml'],
  ['ANTARA Humaniora','https://www.antaranews.com/rss/humaniora.xml'],
  ['ANTARA Warta Bumi','https://www.antaranews.com/rss/warta-bumi.xml'],
  ['ANTARA Top News','https://www.antaranews.com/rss/top-news.xml'],
  ['ANTARA Olahraga','https://www.antaranews.com/rss/olahraga.xml'],
  ['ANTARA Lifestyle','https://www.antaranews.com/rss/lifestyle.xml'],
  ['ANTARA Hiburan','https://www.antaranews.com/rss/hiburan.xml'],
  // Additional Indonesian news publishers' public RSS feeds
  ['Kompas','https://www.kompas.com/rss'],
  ['Kompas Nasional','https://nasional.kompas.com/rss'],
  ['Detik','https://rss.detik.com/index.php/detikcom'],
  ['Tempo','https://www.tempo.co/rss'],
  ['CNN Indonesia','https://www.cnnindonesia.com/rss'],
  ['Republika','https://www.republika.co.id/rss'],
  ['CNBC Indonesia','https://www.cnbcindonesia.com/rss'],
  ['Kumparan','https://kumparan.com/feed'],
  ['CNA Indonesia','https://www.cna.id/api/v1/rss-outbound-feed?_format=xml'],
  // Additional official ANTARA English-language feeds
  ['ANTARA English Latest','https://en.antaranews.com/rss/latest-news.xml'],
  ['ANTARA English World','https://en.antaranews.com/rss/world.xml'],
  ['ANTARA English Business','https://en.antaranews.com/rss/business-investment.xml'],
  ['ANTARA English Current Issue','https://en.antaranews.com/rss/current-issue.xml'],
  ['ANTARA English Explore Indonesia','https://en.antaranews.com/rss/explore-indonesia.xml'],
  ['ANTARA English Articles','https://en.antaranews.com/rss/article.xml'],
  ['ANTARA English Press Release','https://en.antaranews.com/rss/press-release.xml'],
  // CNA category feeds published on its official RSS page
  ['CNA Asia','https://www.cna.id/api/v1/rss-outbound-feed?_format=xml&category=3346'],
  ['CNA Bisnis','https://www.cna.id/api/v1/rss-outbound-feed?_format=xml&category=3321'],
  ['CNA Singapura','https://www.cna.id/api/v1/rss-outbound-feed?_format=xml&category=3301'],
  ['CNA Olahraga','https://www.cna.id/api/v1/rss-outbound-feed?_format=xml&category=3246'],
  ['CNA Dunia','https://www.cna.id/api/v1/rss-outbound-feed?_format=xml&category=3136'],
  // Additional Indonesian publisher feeds; unavailable endpoints are reported, never fabricated
  ['Tribunnews','https://www.tribunnews.com/rss'],
  ['SINDOnews Nasional','https://nasional.sindonews.com/rss'],
  ['Okezone','https://www.okezone.com/rss'],
  ['Kontan Nasional','https://www.kontan.co.id/rss/nasional'],
  ['Kontan Keuangan','https://www.kontan.co.id/rss/keuangan'],
  ['RMOL','https://rmol.id/feed'],
  ['VOI','https://www.voi.id/rss'],
  ['RRI','https://www.rri.co.id/rss'],
  ['Mongabay Indonesia','https://www.mongabay.co.id/feed'],
  ['Media Indonesia','https://mediaindonesia.com/feed'],
  ['Liputan6','https://feed.liputan6.com/rss/news'],
  ['Suara News','https://www.suara.com/rss/news'],
  ['Suara Bisnis','https://www.suara.com/rss/bisnis'],
  ['JawaPos Nasional','https://www.jawapos.com/nasional/rss'],
  ['Detik Berita','https://news.detik.com/berita/rss'],
  ['Detik Finance','https://finance.detik.com/rss'],
  ['CNN Indonesia Nasional','https://www.cnnindonesia.com/nasional/rss'],
  ['CNN Indonesia Ekonomi','https://www.cnnindonesia.com/ekonomi/rss'],
  ['CNBC Indonesia News','https://www.cnbcindonesia.com/news/rss'],
  ['CNBC Indonesia Market','https://www.cnbcindonesia.com/market/rss']
 ];
 // Remove duplicate URLs while retaining the first display label.
 const uniqueFeedMap=new Map();
 for(const f of feeds)if(!uniqueFeedMap.has(f[1]))uniqueFeedMap.set(f[1],f);
 feeds.splice(0,feeds.length,...uniqueFeedMap.values());
 const termGroups=expandNewsTerms(q);
 let fetched=0, failed=0, succeeded=0, matched=0, gateway='';
 const all=[], errors=[];
 async function fetchWithTimeout(url,ms){
  const controller=new AbortController();
  const timer=setTimeout(()=>controller.abort(),ms);
  try{return await fetch(url,{cache:'no-store',signal:controller.signal})}
  finally{clearTimeout(timer)}
 }
 async function getFeed(feed){
  // Cache feed snapshots locally so repeated searches do not redownload unchanged RSS.
  const cacheKey='indodata-rss-v360:'+feed;
  try{const cached=JSON.parse(sessionStorage.getItem(cacheKey)||'null');if(cached&&Date.now()-cached.time<15*60*1000&&Array.isArray(cached.items))return cached.items}catch{}
  const parseXmlItems=xml=>{
   const doc=new DOMParser().parseFromString(xml,'text/xml');
   if(doc.querySelector('parsererror'))throw Error('RSS/Atom XML tidak valid');
   const nodes=[...doc.getElementsByTagName('item'),...doc.getElementsByTagName('entry')];
   return nodes.map(node=>{
    const pick=(names)=>{for(const name of names){const el=node.getElementsByTagName(name)[0]||node.getElementsByTagNameNS('*',name)[0];if(el?.textContent)return el.textContent.trim()}return ''};
    const linkNode=node.getElementsByTagName('link')[0];
    const link=linkNode?.textContent?.trim()||linkNode?.getAttribute?.('href')||pick(['guid','id']);
    return {title:pick(['title']),link,pubDate:pick(['pubDate','published','updated','dc:date']),description:pick(['description','summary','content:encoded','content']),content:pick(['content:encoded','content'])};
   }).filter(x=>x.title&&x.link);
  };
  // Prefer raw XML: unlike the free rss2json endpoint (normally 10 items/feed),
  // this keeps every item exposed by the publisher's current RSS document.
  try{
   const u='https://api.allorigins.win/raw?url='+encodeURIComponent(feed);
   const r=await fetchWithTimeout(u,3500);
   if(!r.ok)throw Error('AllOrigins HTTP '+r.status);
   const items=parseXmlItems(await r.text());
   if(!items.length)throw Error('Feed kosong atau format tidak didukung');
   gateway='AllOrigins XML';
   try{sessionStorage.setItem(cacheKey,JSON.stringify({time:Date.now(),items}))}catch{}
   return items;
  }catch(primary){
   const u='https://api.rss2json.com/v1/api.json?rss_url='+encodeURIComponent(feed);
   const r=await fetchWithTimeout(u,2500);
   if(!r.ok)throw Error('AllOrigins: '+primary.message+'; rss2json HTTP '+r.status);
   const d=await r.json();
   if(d.status!=='ok')throw Error('AllOrigins: '+primary.message+'; rss2json: '+(d.message||'error'));
   const items=(d.items||[]).map(x=>({title:x.title,link:x.link,pubDate:x.pubDate,description:x.description,content:x.content}));
   if(!items.length)throw Error('Kedua gateway tidak mengembalikan item');
   gateway='rss2json fallback';
   try{sessionStorage.setItem(cacheKey,JSON.stringify({time:Date.now(),items}))}catch{}
   return items;
  }
 }
 // A bounded worker pool keeps the larger feed directory reasonably fast.
 let feedIndex=0;
 async function feedWorker(){
  while(feedIndex<feeds.length && !stopped){
   const current=feedIndex++;
   const [name,feed]=feeds[current];
   try{
    const items=await getFeed(feed);
    succeeded++;fetched+=items.length;
    for(const item of items){
     const title=item.title||'';
     if(titleMatchesQuery(title,termGroups)){
      all.push({...item,_feedName:name,_score:scoreNewsTitle(title,termGroups)});
     }
    }
   }catch(err){failed++;errors.push(name+': '+err.message);console.warn('News RSS failed:',name,err)}
  }
 }
 await Promise.all(Array.from({length:Math.min(16,feeds.length)},()=>feedWorker()));
 const seen=new Set();
 const unique=all.filter(item=>{
  const key=(item.link||'').trim()||normalize(item.title);
  if(!key||seen.has(key))return false;
  seen.add(key);return true;
 });
 unique.sort((a,b)=>(b._score-a._score)||(new Date(b.pubDate||0)-new Date(a.pubDate||0)));
 matched=unique.length;
 for(const item of unique.slice(0,n)){
  if(stopped)return;
  add({source:item._feedName||'Multi-Publisher RSS',title:item.title||'Tanpa judul',
   url:item.link||'https://www.antaranews.com/',year:item.pubDate||'',
   summary:(item.description||item.content||'').replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim().slice(0,900),
   doi:'',authors:'',journal:'ANTARA News'});
 }
 const diagnostic=document.createElement('div');
 diagnostic.className='notice';
 diagnostic.style.cssText='margin:14px 0;padding:14px;border:1px solid #344255;border-radius:12px;line-height:1.6';
 if(fetched===0){
  diagnostic.textContent='BERITA RSS V'+APP_VERSION+': tidak ada item yang berhasil diterima. '+failed+'/'+feeds.length+' feed gagal. Kemungkinan gateway RSS/CORS dibatasi atau jaringan tidak dapat mengaksesnya. Coba lagi nanti.';
  if(errors.length)diagnostic.title=errors.slice(0,5).join(' | ');
 }else if(matched===0){
  diagnostic.textContent='BERITA RSS V'+APP_VERSION+': '+fetched+' item berhasil diterima, tetapi tidak ada yang cocok dengan kata kunci "'+q+'" maupun istilah terkait otomatis. Feed diperiksa: '+(feeds.length-failed)+'/'+feeds.length+'. RSS hanya menyediakan berita terbaru, bukan arsip penuh.';
 }else{
  diagnostic.textContent='BERITA RSS V'+APP_VERSION+' BERHASIL: '+fetched+' item diterima dari '+succeeded+'/'+feeds.length+' feed; '+matched+' berita cocok berdasarkan judul (termasuk terjemahan langsung); '+Math.min(matched,n)+' ditampilkan. Gateway terakhir: '+gateway+'. Feed gagal: '+failed+'/'+feeds.length+'.';
 }
 $('results').prepend(diagnostic);
 if(fetched===0)throw Error('Tidak ada feed berita yang berhasil diakses melalui gateway RSS. Lihat pesan diagnostik di bagian hasil.');
}
async function runJob(id,label,fn,q,n){
 active++;updateCounts();setSource(id,'running','MENCARI');
 try{await fn(q,n);setSource(id,'done','SELESAI')}
 catch(e){setSource(id,'error','GAGAL');const p=document.createElement('p');p.className='notice';p.textContent=label+' tidak dapat diakses: '+e.message;$('results').append(p)}
 finally{active--;finished++;updateCounts()}
}
$('form').addEventListener('submit',async e=>{
 e.preventDefault();stopped=false;records=[];finished=0;active=0;$('results').innerHTML='';$('total').textContent='0';$('done').textContent='0/3';$('active').textContent='0';$('export').disabled=true;$('go').disabled=true;$('stop').disabled=false;$('status').textContent='Mencari Crossref, OpenAlex, dan Multi-Publisher RSS…';
 for(const id of ['s-crossref','s-openalex','s-news'])setSource(id,'','MENUNGGU');
 const q=$('q').value.trim(),n=Number($('limit').value);
 await Promise.all([runJob('s-crossref','Crossref',crossref,q,n),runJob('s-openalex','OpenAlex',openalex,q,n),runJob('s-news','Multi-Publisher RSS',newsRss,q,n)]);
 $('go').disabled=false;$('stop').disabled=true;$('status').textContent=stopped?'Pencarian dihentikan.':'Pencarian selesai.';
});
$('stop').addEventListener('click',()=>{stopped=true;$('stop').disabled=true;$('status').textContent='Menghentikan penambahan hasil…'});
$('export').addEventListener('click',()=>{
 if(!records.length)return;
 const rows=records.map(({_key,...r})=>({'Kategori/Sumber':r.source,'Judul':r.title,'Penulis':r.authors||'','Jurnal/Media':r.journal||'','Tanggal/Tahun':r.year||'','DOI':r.doi||'','Abstrak/Ringkasan':r.abstract||r.summary||'','URL':r.url||''}));
 if(window.XLSX){const ws=XLSX.utils.json_to_sheet(rows);ws['!cols']=[{wch:18},{wch:55},{wch:35},{wch:28},{wch:18},{wch:28},{wch:70},{wch:60}];const wb=XLSX.utils.book_new();XLSX.utils.book_append_sheet(wb,ws,'Hasil Pencarian');XLSX.writeFile(wb,'IndoData_Hasil_Pencarian.xlsx')}
 else{const cols=Object.keys(rows[0]);const csv=[cols,...rows.map(r=>cols.map(c=>r[c]??''))].map(row=>row.map(v=>'"'+String(v).replace(/"/g,'""')+'"').join(',')).join('\r\n');const blob=new Blob(['\ufeff'+csv],{type:'text/csv;charset=utf-8'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='IndoData_Hasil_Pencarian.csv';a.click();URL.revokeObjectURL(a.href)}
});