const APP_VERSION='3.3.2';
const $=id=>document.getElementById(id);
document.documentElement.dataset.appVersion=APP_VERSION;
let stopped=false, records=[], finished=0, active=0;
function setSource(id,state,label){const e=$(id);e.className=state;e.querySelector('i').textContent=label}
function normalize(s){return (s||'').toLowerCase().replace(/https?:\/\/doi.org\//g,'').replace(/[^a-z0-9]+/g,' ').trim()}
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
 const u='https://api.crossref.org/works?query='+encodeURIComponent(q)+'&rows='+n+'&select=title,URL,DOI,published,abstract,author,container-title';
 const r=await fetch(u);if(!r.ok)throw Error('HTTP '+r.status);const j=await r.json();
 for(const x of j.message.items||[]){if(stopped)return;const title=x.title?.[0],url=x.URL||(x.DOI?'https://doi.org/'+x.DOI:'');if(!title||!url)continue;
 add({source:'Crossref',title,url,doi:x.DOI||'',year:x.published?.['date-parts']?.[0]?.join('-')||'',authors:(x.author||[]).map(a=>[a.given,a.family].filter(Boolean).join(' ')).join('; '),journal:x['container-title']?.[0]||'',abstract:(x.abstract||'').replace(/<[^>]*>/g,' ').slice(0,900)});
 }
}
async function openalex(q,n){
 const u='https://api.openalex.org/works?search='+encodeURIComponent(q)+'&per-page='+n;
 const r=await fetch(u);if(!r.ok)throw Error('HTTP '+r.status);const j=await r.json();
 for(const x of j.results||[]){if(stopped)return;const url=x.primary_location?.landing_page_url||x.doi||x.id;if(!x.title||!url)continue;
 const inv=x.abstract_inverted_index;let abstract='';if(inv){const words=[];for(const [w,positions] of Object.entries(inv))for(const pos of positions)words[pos]=w;abstract=words.filter(Boolean).join(' ').slice(0,900)}
 add({source:'OpenAlex',title:x.title,url,doi:(x.doi||'').replace('https://doi.org/',''),year:x.publication_year||'',authors:(x.authorships||[]).map(a=>a.author?.display_name).filter(Boolean).join('; '),journal:x.primary_location?.source?.display_name||'',abstract});
 }
}
async function newsRss(q,n){
// Bidirectional Indonesian/English topic vocabulary. A query in either
// language expands to related terms before matching RSS title and summary.
const NEWS_SYNONYM_GROUPS = [
 ['conflict','conflicts','konflik','perang','war','wars','bentrokan','clash','clashes','pertikaian','dispute','disputes','ketegangan','tension','tensions','invasi','invasion','serangan','attack','attacks','gencatan senjata','ceasefire','hostilities','permusuhan'],
 ['banjir','flood','floods','flooding','genangan','luapan','luapan sungai','terendam','merendam','hujan deras','curah hujan','bencana hidrometeorologi'],
 ['economy','economic','ekonomi','perekonomian','inflasi','inflation','rupiah','nilai tukar','kurs','investasi','investment','perdagangan','trade','ekspor','export','impor','import','pasar','market','harga pangan','pertumbuhan ekonomi','business','bisnis','finance','keuangan'],
 ['school','schools','sekolah','pendidikan','education','siswa','student','students','murid','pelajar','guru','teacher','teachers','kurikulum','kampus','universitas','university','kuliah','mahasiswa'],
 ['politics','political','politik','pemilu','election','elections','pilpres','pemilihan','partai','parlemen','presiden','pemerintah','government'],
 ['earthquake','gempa','gempa bumi','seismik','tsunami'],
 ['fire','fires','kebakaran','terbakar','pemadam'],
 ['health','kesehatan','rumah sakit','hospital','dokter','medical','medis','penyakit','wabah','virus'],
 ['technology','teknologi','digital','artificial intelligence','kecerdasan buatan','ai','siber','cyber','internet'],
 ['environment','lingkungan','iklim','climate','polusi','pencemaran','hutan','deforestasi','sampah'],
 ['crime','kriminal','kriminalitas','kejahatan','polisi','penangkapan','tersangka','korupsi','corruption'],
 ['transport','transportasi','lalu lintas','kemacetan','traffic','kecelakaan','accident','mudik','kereta','pesawat'],
 // Geopolitical/entity topics: queries like Russia/Rusia should also find
 // relevant stories that refer to the country through its leaders or cities.
 ['rusia','russia','russian','russians','moskow','moskwa','moscow','kremlin','putin','ukraina','ukraine','ukrainian','kyiv','kiev'],
 ['israel','israeli','palestina','palestine','palestinian','gaza','hamas','tepi barat','west bank'],
 ['amerika','amerika serikat','united states','us','usa','america','american','washington','white house','trump'],
 ['china','tiongkok','beijing','cina','chinese','xi jinping'],
 ['iran','iranian','teheran','tehran'],
 ['yaman','yemen','houthi','houthi rebels','laut merah','red sea'],
 ['indonesia','indonesian','jakarta','nusantara','pemerintah indonesia']
].map(group=>group.map(normalize));
function expandNewsTerms(query){
 const qn=normalize(query), qTokens=qn.split(' ').filter(Boolean);
 const expanded=new Set([qn,...qTokens]);
 for(const group of NEWS_SYNONYM_GROUPS){
  const related=group.some(alias=>{
   if(alias.includes(' ')) return qn.includes(alias);
   return qTokens.some(token=>token===alias || (token.length>5 && alias.length>5 && (token.startsWith(alias)||alias.startsWith(token))));
  });
  if(related) for(const alias of group) expanded.add(alias);
 }
 // Handle common English plurals and Indonesian/English spelling variants.
 for(const token of [...expanded]){
  if(token.endsWith('s') && token.length>4) expanded.add(token.slice(0,-1));
  if(token.endsWith('ies') && token.length>5) expanded.add(token.slice(0,-3)+'y');
 }
 return [...expanded].filter(term=>term.length>2).sort((a,b)=>b.length-a.length);
}
function newsTermMatches(text, terms){
 const padded=' '+text+' ';
 const tokens=new Set(text.split(' ').filter(Boolean));
 return terms.filter(term=>{
  if(term.includes(' ')) return padded.includes(' '+term+' ');
  if(tokens.has(term)) return true;
  // Allow safe morphological variants (e.g. Russian/Russia, students/student)
  // without matching arbitrary short fragments.
  if(term.length>=6){
   for(const token of tokens){
    if(token.length>=6 && (token.startsWith(term) || term.startsWith(token))) return true;
   }
  }
  return false;
 });
}
 // Official Multi-Publisher RSS feeds. GitHub Pages cannot read cross-origin XML directly,
 // so try two public RSS/CORS gateways and report failures transparently.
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
  ['CNA Indonesia','https://www.cna.id/api/v1/rss-outbound-feed?_format=xml']
 ];
 const terms=expandNewsTerms(q);
 const originalTerms=normalize(q).split(' ').filter(w=>w.length>1);
 let fetched=0, failed=0, matched=0, gateway='';
 const all=[], errors=[];
 async function fetchWithTimeout(url,ms){
  const controller=new AbortController();
  const timer=setTimeout(()=>controller.abort(),ms);
  try{return await fetch(url,{cache:'no-store',signal:controller.signal})}
  finally{clearTimeout(timer)}
 }
 async function getFeed(feed){
  // Reuse recent RSS responses after refresh/search to avoid downloading unchanged feeds.
  const cacheKey='indodata-rss-v332:'+feed;
  try{const cached=JSON.parse(sessionStorage.getItem(cacheKey)||'null');if(cached&&Date.now()-cached.time<5*60*1000&&Array.isArray(cached.items))return cached.items}catch{}
  // First gateway returns parsed JSON; second returns raw XML for browser parsing.
  const u1='https://api.rss2json.com/v1/api.json?rss_url='+encodeURIComponent(feed);
  try{
   const r=await fetchWithTimeout(u1,8000);
   if(!r.ok)throw Error('rss2json HTTP '+r.status);
   const d=await r.json();
   if(d.status!=='ok')throw Error(d.message||'rss2json error');
   gateway='rss2json';
   const items=(d.items||[]).map(x=>({title:x.title,link:x.link,pubDate:x.pubDate,description:x.description,content:x.content}));
   try{sessionStorage.setItem(cacheKey,JSON.stringify({time:Date.now(),items}))}catch{}
   return items;
  }catch(first){
   const u2='https://api.allorigins.win/raw?url='+encodeURIComponent(feed);
   const r=await fetchWithTimeout(u2,6000);
   if(!r.ok)throw Error('rss2json: '+first.message+'; AllOrigins HTTP '+r.status);
   const xml=await r.text();
   const doc=new DOMParser().parseFromString(xml,'text/xml');
   if(doc.querySelector('parsererror'))throw Error('RSS XML tidak valid');
   gateway='AllOrigins';
   const items=[...doc.querySelectorAll('item')].map(x=>({
    title:x.querySelector('title')?.textContent||'',
    link:x.querySelector('link')?.textContent||'',
    pubDate:x.querySelector('pubDate')?.textContent||'',
    description:x.querySelector('description')?.textContent||'',
    content:x.getElementsByTagName('content:encoded')[0]?.textContent||''
   }));
   try{sessionStorage.setItem(cacheKey,JSON.stringify({time:Date.now(),items}))}catch{}
   return items;
  }
 }
 // A small worker pool avoids opening every RSS/CORS request simultaneously.
 let feedIndex=0;
 async function feedWorker(){
  while(feedIndex<feeds.length && !stopped){
   const current=feedIndex++;
   const [name,feed]=feeds[current];
   try{
    const items=await getFeed(feed);
    fetched+=items.length;
    for(const item of items){
     const title=normalize(item.title||'');
     const body=normalize((item.description||'')+' '+(item.content||''));
     const hay=title+' '+body;
     const hits=newsTermMatches(hay,terms);
     const titleHits=newsTermMatches(title,terms);
     const exactHits=newsTermMatches(hay,originalTerms);
     if(!terms.length||hits.length){
      all.push({...item,_feedName:name,_score:hits.length*3+titleHits.length*8+exactHits.length*12});
     }
    }
   }catch(err){failed++;errors.push(name+': '+err.message);console.warn('News RSS failed:',name,err)}
  }
 }
 await Promise.all(Array.from({length:Math.min(6,feeds.length)},()=>feedWorker()));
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
  diagnostic.textContent='BERITA RSS V'+APP_VERSION+' BERHASIL: '+fetched+' item diperiksa; '+matched+' berita cocok (termasuk sinonim/terjemahan);  '+Math.min(matched,n)+' ditampilkan. Gateway: '+gateway+'. Feed gagal: '+failed+'/'+feeds.length+'.';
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