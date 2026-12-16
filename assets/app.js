const $=id=>document.getElementById(id);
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
 // Pull several official ANTARA category feeds, not only the single latest-news feed.
 // RSS is converted to JSON because this static GitHub Pages app cannot rely on RSS CORS.
 const feeds=[
  ['ANTARA Terkini','https://www.antaranews.com/rss/terkini.xml'],
  ['ANTARA Ekonomi','https://www.antaranews.com/rss/ekonomi.xml'],
  ['ANTARA Metro','https://www.antaranews.com/rss/metro.xml'],
  ['ANTARA Dunia','https://www.antaranews.com/rss/dunia.xml'],
  ['ANTARA Tekno','https://www.antaranews.com/rss/tekno.xml'],
  ['ANTARA Hukum','https://www.antaranews.com/rss/hukum.xml'],
  ['ANTARA Politik','https://www.antaranews.com/rss/politik.xml'],
  ['ANTARA Humaniora','https://www.antaranews.com/rss/humaniora.xml'],
  ['ANTARA Warta Bumi','https://www.antaranews.com/rss/warta-bumi.xml'],
  ['ANTARA Top News','https://www.antaranews.com/rss/top-news.xml']
 ];
 const terms=normalize(q).split(' ').filter(w=>w.length>1);
 let fetched=0, matched=0, failed=0;
 const all=[];
 await Promise.all(feeds.map(async ([name,feed])=>{
  try{
   const endpoint='https://api.rss2json.com/v1/api.json?rss_url='+encodeURIComponent(feed);
   const response=await fetch(endpoint);
   if(!response.ok)throw Error('HTTP '+response.status);
   const data=await response.json();
   if(data.status!=='ok')throw Error(data.message||'RSS converter error');
   const items=data.items||[];
   fetched+=items.length;
   for(const item of items){
    const hay=normalize((item.title||'')+' '+(item.description||'')+' '+(item.content||''));
    // Require every meaningful keyword token to reduce irrelevant matches.
    const isMatch=terms.length===0||terms.every(t=>hay.includes(t));
    if(isMatch)all.push({...item,_feedName:name});
   }
  }catch(err){failed++;console.warn('RSS feed failed:',name,err)}
 }));
 const seen=new Set();
 const unique=all.filter(item=>{
  const key=(item.link||'').trim()||normalize(item.title);
  if(!key||seen.has(key))return false;
  seen.add(key);return true;
 });
 matched=unique.length;
 unique.sort((a,b)=>new Date(b.pubDate||0)-new Date(a.pubDate||0));
 for(const item of unique.slice(0,n)){
  if(stopped)return;
  add({
   source:item._feedName||'ANTARA RSS',
   title:item.title||'Tanpa judul',
   url:item.link||'https://www.antaranews.com/',
   year:item.pubDate||'',
   summary:(item.description||item.content||'').replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim().slice(0,900),
   doi:'',authors:'',journal:'ANTARA News'
  });
 }
 const diagnostic=document.createElement('p');
 diagnostic.className='notice';
 if(failed===feeds.length){
  diagnostic.textContent='ANTARA RSS gagal diakses pada semua '+feeds.length+' feed. Kemungkinan layanan konversi RSS sedang membatasi akses atau tidak merespons.';
 }else if(matched===0){
  diagnostic.textContent='ANTARA RSS berhasil diperiksa: '+fetched+' item diterima dari feed yang berhasil, tetapi tidak ada yang cocok dengan semua kata kunci "'+q+'". Feed RSS hanya memuat berita terbaru/terbatas, bukan arsip lengkap. Feed gagal: '+failed+'/'+feeds.length+'.';
 }else{
  diagnostic.textContent='ANTARA RSS: '+fetched+' item diperiksa dari beberapa kategori; '+matched+' berita cocok, '+Math.min(matched,n)+' ditampilkan. Feed gagal: '+failed+'/'+feeds.length+'.';
 }
 $('results').append(diagnostic);
 if(fetched===0&&failed>0)throw Error('Semua feed gagal. Coba lagi nanti.');
}
async function runJob(id,label,fn,q,n){
 active++;updateCounts();setSource(id,'running','MENCARI');
 try{await fn(q,n);setSource(id,'done','SELESAI')}
 catch(e){setSource(id,'error','GAGAL');const p=document.createElement('p');p.className='notice';p.textContent=label+' tidak dapat diakses: '+e.message;$('results').append(p)}
 finally{active--;finished++;updateCounts()}
}
$('form').addEventListener('submit',async e=>{
 e.preventDefault();stopped=false;records=[];finished=0;active=0;$('results').innerHTML='';$('total').textContent='0';$('done').textContent='0/3';$('active').textContent='0';$('export').disabled=true;$('go').disabled=true;$('stop').disabled=false;$('status').textContent='Mencari Crossref, OpenAlex, dan ANTARA RSS…';
 for(const id of ['s-crossref','s-openalex','s-news'])setSource(id,'','MENUNGGU');
 const q=$('q').value.trim(),n=Number($('limit').value);
 await Promise.all([runJob('s-crossref','Crossref',crossref,q,n),runJob('s-openalex','OpenAlex',openalex,q,n),runJob('s-news','ANTARA RSS',newsRss,q,n)]);
 $('go').disabled=false;$('stop').disabled=true;$('status').textContent=stopped?'Pencarian dihentikan.':'Pencarian selesai.';
});
$('stop').addEventListener('click',()=>{stopped=true;$('stop').disabled=true;$('status').textContent='Menghentikan penambahan hasil…'});
$('export').addEventListener('click',()=>{
 if(!records.length)return;
 const rows=records.map(({_key,...r})=>({'Kategori/Sumber':r.source,'Judul':r.title,'Penulis':r.authors||'','Jurnal/Media':r.journal||'','Tanggal/Tahun':r.year||'','DOI':r.doi||'','Abstrak/Ringkasan':r.abstract||r.summary||'','URL':r.url||''}));
 if(window.XLSX){const ws=XLSX.utils.json_to_sheet(rows);ws['!cols']=[{wch:18},{wch:55},{wch:35},{wch:28},{wch:18},{wch:28},{wch:70},{wch:60}];const wb=XLSX.utils.book_new();XLSX.utils.book_append_sheet(wb,ws,'Hasil Pencarian');XLSX.writeFile(wb,'IndoData_Hasil_Pencarian.xlsx')}
 else{const cols=Object.keys(rows[0]);const csv=[cols,...rows.map(r=>cols.map(c=>r[c]??''))].map(row=>row.map(v=>'"'+String(v).replace(/"/g,'""')+'"').join(',')).join('\r\n');const blob=new Blob(['\ufeff'+csv],{type:'text/csv;charset=utf-8'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='IndoData_Hasil_Pencarian.csv';a.click();URL.revokeObjectURL(a.href)}
});