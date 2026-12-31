/* Static handbook. No trackers, accounts, payment collection, or remote database. */
'use strict';
const $ = (selector, root = document) => root.querySelector(selector);
const PREP_STORAGE_KEY = 'osaka2027-prep-v36';
const escapeText = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const iconPaths = {search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',print:'<path d="M6 8V3h12v5M6 17H3V9h18v8h-3M6 14h12v7H6z"/>',plane:'<path d="m3 12 7 1 7 8 2-1-4-8 6-8-2-1-8 6-8 1z"/>',train:'<rect x="5" y="3" width="14" height="16" rx="4"/><path d="M5 11h14M9 19l-2 3m8-3 2 3M9 6h6"/><path d="M8 15h1m6 0h1"/>',bag:'<rect x="5" y="7" width="14" height="14" rx="3"/><path d="M9 7V4h6v3M9 12v5m6-5v5"/>',calendar:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 2v6m10-6v6M3 11h18"/>',map:'<path d="m3 5 6-2 6 2 6-2v16l-6 2-6-2-6 2zM9 3v16m6-14v16"/>'};
function icon(name) { return `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${iconPaths[name] || iconPaths.map}</svg>`; }
document.querySelectorAll('[data-icon]').forEach(el => { el.innerHTML = icon(el.dataset.icon); });
const groupMeta = {
  before:{label:'出發前',eyebrow:'BEFORE YOU GO',title:'準備好，再輕鬆出發。',description:'行前提醒、票券、入境、預算與第一次去日本的實用操作。',tags:['飯店早餐固定','每人一張實體 ICOCA','訂位資料離線備份']},
  day1:{label:'第一天',eyebrow:'DAY 01 · 02.04 THU',title:'抵達大阪，今晚早點休息。',description:'桃園機場報到、關西機場入境與 HARUKA。入住後只買便利商店宵夜。',tags:['小年夜','桃園第一航廈','AK176 15:40–19:30'],photo:'city'},
  day2:{label:'第二天',eyebrow:'DAY 02 · 02.05 FRI',title:'在京都，把腳步放慢。',description:'伏見稻荷、清水寺與東山散步；晚上回梅田，一起吃大阪燒。',tags:['除夕','08:00 離店','京阪京都、大阪一日券'],photo:'inari'},
  day3:{label:'第三天',eyebrow:'DAY 03 · 02.06 SAT',title:'購物日，各逛各的也很好。',description:'早上道頓堀與心齋橋，下午梅田購物；三店入店依當日券況。正餐選去，累了就分流，不為排隊延誤集合。',tags:['初一','08:00 離店・需券再領','飯店 9F 櫃檯旁：主線 18:55，夜景組 17:25'],photo:'city'},
  day4:{label:'第四天',eyebrow:'DAY 04 · 02.07 SUN',title:'先逛大阪城，從容去機場。',description:'11:00 開始午餐；回程首選 HARUKA，為退稅持出確認、報到與出境留好時間。',tags:['初二','08:00 離店','AK177 20:55–23:15'],photo:'castle'},
  quick:{label:'行程・穿搭速查',eyebrow:'YOUR POCKET GUIDE',title:'四天行程，衣物也一起看。',description:'每天去哪、怎麼穿，放在同一張速查表。下方件數只計另外放進行李，不重複算身上穿的。',tags:['每日行程','室內暖氣可脫層','每人行李件數']},
  extra:{label:'備用行程',eyebrow:'PLAN B, NO PRESSURE',title:'留一點，可以改變的空間。',description:'臨空城是 D4 的整套替代方案；大阪城夜景是 D3 的自願支線，不與原行程硬疊加。',tags:['整套替換，不重複加總','夜景自願參加','天候差就取消']}
};
let handbook = null, photos = [], places = [], routeMaps = [], currentPage = 'home', searchItems = [], mapsFilter = 'all';
const handbookVersion = () => escapeText(handbook?.sourceVersion || 'V37');
const handbookDate = value => /^\d{4}-\d{2}-\d{2}$/.test(String(value || '')) ? escapeText(String(value).replaceAll('-','/')) : '尚待核對';
function sourceStatusHTML(){return `來源：${handbookVersion()} 手冊，資料核對至 ${handbookDate(handbook?.verifiedAt)}。網站整理於 ${handbookDate(handbook?.convertedAt)}。<br>2027 指定日班表、票價與入場規則，仍以官方及現場公告為準。`;}
const app = $('#app');
const route = () => {const [page='home', section=''] = location.hash.replace(/^#\/?/,'').split('/');return {page,section};};
const sectionLink = s => `#/${s.group}/${s.id}`;
const photo = id => photos.find(p => p.id === id && (p.src || p.remoteUrl));
function photoFigure(id, className='chapter-photo') {
  const p=photo(id); if(!p) return '';
  return `<figure class="${className}"><img src="${escapeText(p.src || p.remoteUrl)}" alt="${escapeText(p.alt)}" loading="lazy" width="1280" height="853"><figcaption><a href="${escapeText(p.sourceUrl)}" target="_blank" rel="noopener noreferrer">${escapeText(p.author)} · ${escapeText(p.license)}</a></figcaption></figure>`;
}
function matchSection(group, pattern) {return handbook.sections.find(s => s.group===group && pattern.test(s.title));}
function shortcut(group, pattern) {const s=matchSection(group,pattern);return s ? sectionLink(s) : `#/${group}`;}
function home() {
  const cards=[
    ['day1','01','2/4・四','抵達關西，梅田入住','桃園第一航廈搭機，HARUKA 到大阪，便利商店宵夜後休息。','搭機日','plane'],
    ['day2','02','2/5・五','京都散步，大阪燒晚餐','伏見稻荷、清水寺。坡道不勉強，空中庭園選去。','京都步行日','train'],
    ['day3','03','2/6・六','心齋橋與梅田，彈性購物','HANDS 買鞋墊、SOUTH 三店視當日券況；午晚餐隨大家喜好。','自由分流日','bag'],
    ['day4','04','2/7・日','大阪城，午餐後回機場','11:00 午餐，HARUKA 首選。託運前先做退稅持出確認。','返程日','plane']
  ];
  app.innerHTML=`<section class="home-intro"><div class="hero-text"><p class="eyebrow">KANSAI, AT OUR OWN PACE.</p><h1>大阪・京都<br><span>我們的四天三夜。</span></h1><p class="hero-copy">五人同行，三晚不換飯店。<br>行程有方向，走法留彈性。第一次出國，也能慢慢來。</p><div class="hero-actions"><a class="button button--primary" href="#/quick">打開隨身速查</a><a class="button button--secondary" href="#/before">先看出發準備</a></div><p class="hero-note">2027.02.04–02.07　大阪・京都自由行</p></div><div class="hero-visual"><img src="${escapeText(photo('castle')?.src || 'assets/hero.svg')}" alt="大阪城與城市景色" width="1280" height="853"><span class="hero-visual-label">OSAKA / KYOTO</span></div></section>
  ${photo('castle')?`<p class="hero-photo-credit">首頁照片：<a href="${escapeText(photo('castle').sourceUrl)}" target="_blank" rel="noopener noreferrer">${escapeText(photo('castle').author)}</a>，<a href="${escapeText(photo('castle').licenseUrl)}" target="_blank" rel="noopener noreferrer">${escapeText(photo('castle').license)}</a>。歷史景觀參考，非 2027 冬季當日照片。</p>`:''}
  <section class="trip-facts" aria-label="旅行重要資訊"><div><small>同行人數</small><strong>5 人同行</strong><span>可分組自由活動</span></div><div><small>住宿基地</small><strong>阪急大阪龍仕柏飯店</strong><span>三晚同飯店，梅田出發</span></div><div><small>每日節奏</small><strong>早餐後 08:00 出門</strong><span>第二天至第四天</span></div><div><small>資料版本</small><strong data-meta-version>手冊 ${handbookVersion()} 網站版</strong><span data-meta-verified>核對日 ${handbookDate(handbook.verifiedAt)}</span></div></section>
  <section class="home-section"><div class="section-heading"><div><p class="eyebrow">FOUR DAYS, ONE GOOD TRIP</p><h2>每天怎麼走</h2></div><a href="#/quick">查看行程與穿搭速查</a></div><div class="day-card-grid">${cards.map(([g,n,date,title,desc,tag,ic])=>`<a class="day-card" href="#/${g}"><div class="day-card-top"><span class="day-number">${n}</span>${icon(ic)}<span class="day-card-date">${date}</span></div><div class="tag-row"><span class="tag">${tag}</span></div><h3>${title}</h3><p>${desc}</p><span class="day-card-time">${groupMeta[g].tags[1]}</span></a>`).join('')}</div></section>
  <section class="home-section"><div class="section-heading"><div><p class="eyebrow">FIND IT FAST</p><h2>出門在外，先找這些</h2></div></div><div class="quick-grid">${[
    ['train','HARUKA 購票與劃位','辨認電子票或紙票，查指定席怎麼啟用。',shortcut('day1',/HARUKA 怎麼買/)],
    ['train','ICOCA 實體卡怎麼買','在哪裡買、怎麼加值，趕車時怎麼辦。','#/before/icoca-guide'],
    ['calendar','QR 憑證怎麼保存','分清入境、購物、車票與寄物的截圖規則。','#/before/qr-guide'],
    ['bag','衣服到底帶幾件','身上穿的和放進行李的，分開算。','#/quick/packing-counts'],
    ['bag','D3 取券與購物集合','08:00 出門，依當日公告確認取券與集合點。',shortcut('day3',/三店入場/)],
    ['plane','回程機場與退稅','託運前先做持出確認，再報到與出境。',shortcut('day4',/抵達關西.*後/)],
    ['map','Google 地圖導航','找路線圖，從目前位置規劃步行或搭車。','#/maps'],
    ['map','分流後回飯店','自己搭地鐵回梅田，確認方向與下車站。',shortcut('before',/脫隊也能回飯店/)]
  ].map(([ic,t,d,url])=>`<a class="quick-link" href="${url}">${icon(ic)}<div><h3>${t}</h3><p>${d}</p></div></a>`).join('')}</div></section>
  <aside class="notice home-notice"><strong>最高旅遊原則</strong><p>有人累了、不想跟，可以自己去想去的地方，尤其是第三天。離隊前傳店名、樓層與回報時間，保持網路與定位，平安回飯店。</p></aside>
  <section class="home-section"><div class="section-heading"><div><p class="eyebrow">BEFORE WE LEAVE</p><h2>出發前的小清單</h2></div><a href="#/before">完整行前教學</a></div><div class="checklist" id="prep-checklist"></div><p class="secondary-note">勾選只儲存在這台裝置，不會傳送或同步給其他團員。</p></section>
  <div class="notice notice--warning"><strong>公開網站不放私人憑證</strong><p>團員資料、訂單與付款明細，請留在私人確認單。此站不提供原始 Word 下載，也不把「隱藏連結」當成密碼保護。</p></div>`;
  const tasks=['檢查護照效期與英文姓名','確認來回航班、20 kg 託運與 7 kg 手提','依飯店規定完成晚到通知，確認預計入住時間','旅平險與不便險依需求投保，保障時間涵蓋實際返家','各自確認日本可用的上網與語音通話方式，保存緊急電話','完成 VJW，保存每人最新 QR','依日期確認 HARUKA 啟用與劃位方式','京阪票券依使用人分單管理，核對各自票券與 QR','檢查退稅商品與退款資料；藥品另查日本及臺灣攜帶規定','衣物依件數裝箱，預留伴手禮空間'];
  let checked={};try{checked=JSON.parse(localStorage.getItem(PREP_STORAGE_KEY)||'{}');}catch{}
  $('#prep-checklist').innerHTML=tasks.map((t,i)=>`<label class="checklist-item"><input type="checkbox" data-check="${i}" ${checked[i]?'checked':''}><span>${t}</span></label>`).join('');
}
function renderTable(b) {
  const headers=b.headers || []; const rows=b.rows || [];
  if(!rows.length)return headers.length===1?`<aside class="notice">${headers[0]}</aside>`:`<div class="summary-grid">${headers.map(h=>`<div class="summary-item">${h}</div>`).join('')}</div>`;
  const timeline=headers.length===3 && /時間/.test(stripHTML(headers[0]||'')) && !/現行|營業/.test(stripHTML(headers[0]||''));
  if(timeline) return `<div class="timeline"><p class="secondary-note timeline-heading">${headers.join(" ・ ")}</p>${rows.map(row=>row.length===1?`<h3 class="timeline-group">${row[0]}</h3>`:`<div class="timeline-row"><div class="timeline-time">${row[0] || ''}</div><div class="timeline-body"><h3>${row[1] || ''}</h3><div>${row[2] || ''}</div></div></div>`).join('')}</div>`;
  return `<div class="table-scroll" tabindex="0" role="region" aria-label="${escapeText(stripHTML(headers.join('、')).slice(0,80)||'手冊表格')}，可左右捲動"><table><thead><tr>${headers.map(h=>`<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${rows.map(row=>`<tr${row.length===1?' class="table-group"':''}>${row.map((c,i)=>`<${i===0?'th scope="row"':'td'} data-label="${escapeText(stripHTML(headers[i]||''))}"${row.length===1?` colspan="${Math.max(1,headers.length)}"`:''}>${c}</${i===0?'th':'td'}>`).join('')}</tr>`).join('')}</tbody></table></div>`;
}
function stripHTML(html){const node=document.createElement('div');node.innerHTML=html;return node.textContent||'';}
const modeLabel = mode => ({walking:'步行導航',transit:'搭車導航',driving:'開車路線'}[mode] || '開啟導航');
// The arrival-day origin is the airport. Later trips to JR Osaka start in Umeda.
function placeForDay(place,day) {
  return day==='day1' && place.id==='jr-osaka' ? {...place,mode:'transit'} : place;
}
function mapsURL(place, mode=place.mode){
  const url=new URL('https://www.google.com/maps/dir/');
  url.search=new URLSearchParams({api:'1',destination:place.query,travelmode:mode,dir_action:'navigate'});
  return url.href;
}
function placeURL(place){return 'https://www.google.com/maps/search/?'+new URLSearchParams({api:'1',query:place.query});}
function placeButtons(place){
  const alternate=place.mode==='walking'?'transit':place.mode==='transit'?'walking':null;
  return `<div class="place-actions"><a class="button button--primary" data-map-place="${escapeText(place.id)}" href="${escapeText(mapsURL(place))}" target="_blank" rel="noopener noreferrer">${icon('map')}${modeLabel(place.mode)}</a>${alternate?`<a class="button button--secondary" href="${escapeText(mapsURL(place,alternate))}" target="_blank" rel="noopener noreferrer">${modeLabel(alternate)}</a>`:''}<a class="place-view" href="${escapeText(placeURL(place))}" target="_blank" rel="noopener noreferrer">查看地點 ↗</a></div>`;
}
function mapsCards(){
  const query=($('#place-search')?.value||'').trim().toLocaleLowerCase();
  const selected=places.filter(p=>(mapsFilter==='all'||p.groups.includes(mapsFilter))&&[p.name,p.address,...p.aliases].join(' ').toLocaleLowerCase().includes(query)).map(p=>placeForDay(p,mapsFilter));
  $('#maps-count').textContent=`${selected.length} 個地點`;
  $('#maps-grid').innerHTML=selected.length?selected.map(p=>`<section class="place-card" id="place-${escapeText(p.id)}"><p class="place-day">${p.groups.map(g=>groupMeta[g]?.label||g).join('・')}</p><h2>${escapeText(p.name)}</h2><p class="place-address">${escapeText(p.address)}</p>${p.note?`<p class="place-note">${escapeText(p.note)}</p>`:''}${placeButtons(p)}</section>`).join(''):'<p class="empty-state">沒有符合的地點，請換關鍵字或日期。</p>';
}
function routeFigure(map){
  const stops=(map.stops||[]).map(id=>places.find(p=>p.id===id)).filter(Boolean).map(p=>placeForDay(p,map.group));
  return `<figure id="map-${escapeText(map.id)}" class="route-diagram" data-route-map="${escapeText(map.id)}">
    <h3>${escapeText(map.title)}</h3>
    <p class="secondary-note">手機可左右滑動，或點「放大查看圖」看完整標記。</p>
    <div class="route-map-scroll" tabindex="0" role="region" aria-label="${escapeText(map.title)}，可左右滑動"><img src="${escapeText(map.src)}" alt="${escapeText(map.alt)}" width="${map.width}" height="${map.height}" loading="lazy"></div>
    <figcaption><p>${escapeText(map.note)} 示意非比例；入口、營運、樓層與現場指標優先。</p>
      <div class="route-map-tools"><a href="${escapeText(map.src)}" target="_blank" rel="noopener noreferrer">放大查看圖</a>${map.sourceUrl?`<a href="${escapeText(map.sourceUrl)}" target="_blank" rel="noopener noreferrer">${escapeText(map.sourceLabel)}</a>`:''}</div>
      ${stops.length?`<div class="route-stop-links" aria-label="圖中地點導航">${stops.map(p=>`<a href="${escapeText(mapsURL(p))}" target="_blank" rel="noopener noreferrer" title="${modeLabel(p.mode)}">${escapeText(p.name)}・${modeLabel(p.mode)}</a>`).join('')}</div>`:''}
    </figcaption></figure>`;
}
function mapsPage(){
  mapsFilter='all';
  app.innerHTML=`<section class="chapter-heading"><p class="eyebrow">GOOGLE MAPS, ONE TAP AWAY</p><h1>選個地點，從這裡出發。</h1><p>點「步行導航」或「搭車導航」，開啟 Google 地圖，以目前位置規劃路線；也可自行更改交通方式。</p></section><aside class="notice maps-notice"><strong>先核對分店，再按開始。</strong><p>有安裝 Google 地圖時通常會開啟 App，否則以網頁開啟。定位未開啟時請自行輸入起點；有時會先顯示路線預覽，需再按「開始」。本網站不取得你的定位。</p><p>大樓樓層、取券集合點與機場流程，仍看每日詳細行程。導航只到建物或入口，不保證直達店內；搭車班次與道路管制以當日為準。<a href="https://developers.google.com/maps/documentation/urls/get-started#directions-action" target="_blank" rel="noopener noreferrer">Google 官方開啟方式 ↗</a></p></aside><section class="maps-browser" aria-label="搜尋地點"><label for="place-search">找飯店、景點、車站或店名</label><input id="place-search" class="search-input" type="search" placeholder="例如：HANDS、御旅社、寶可夢" autocomplete="off"><div class="map-filters" role="group" aria-label="按行程篩選">${[['all','全部'],['day1','第一天'],['day2','第二天'],['day3','第三天'],['day4','第四天'],['extra','備用行程']].map(([g,label])=>`<button type="button" data-map-filter="${g}" aria-pressed="${g==='all'}">${label}</button>`).join('')}</div><p id="maps-count" class="secondary-note" aria-live="polite"></p><div id="maps-grid" class="maps-grid"></div></section>`;
  mapsCards();
  if(routeMaps.length){const strip=document.createElement('aside');strip.className='route-map-index';strip.innerHTML=`<h2>手冊路線圖</h2><p>依各日行程閱讀，保留手冊的入口與位置標記。</p><div class="place-chips">${routeMaps.map(m=>`<a href="#/${escapeText(m.group)}/map-${escapeText(m.id)}">${escapeText(groupMeta[m.group].label)}・${escapeText(m.title)}</a>`).join('')}</div>`;$('.maps-browser').before(strip);}
}
function addPlaceLinks(root){
  // Match known public venues only, once per section; preserve original source links.
  const aliases=places.map(p=>placeForDay(p,currentPage)).flatMap(p=>p.aliases.map(alias=>({alias,place:p}))).sort((a,b)=>b.alias.length-a.alias.length);
  if(!aliases.length)return;
  const escaped=aliases.map(a=>a.alias.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'));
  const pattern=new RegExp(escaped.join('|'),'giu');
  const byName=new Map(aliases.map(a=>[a.alias.toLocaleLowerCase(),a.place]));
  for(const section of root.querySelectorAll('.manual-section')){
    const seen=new Set(),nodes=[];
    const walker=document.createTreeWalker(section,NodeFilter.SHOW_TEXT,{acceptNode(node){return node.parentElement?.closest('a,button,h1,h2,h3,h4,script,style,summary')?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT;}});
    while(walker.nextNode())nodes.push(walker.currentNode);
    for(const node of nodes){
      const value=node.nodeValue;pattern.lastIndex=0;const matches=[...value.matchAll(pattern)];if(!matches.length)continue;
      const fragment=document.createDocumentFragment();let cursor=0,changed=false;
      for(const m of matches){const p=byName.get(m[0].toLocaleLowerCase());if(!p||seen.has(p.id))continue;
        // Avoid turning the Osaka part of an unrecognised Osaka DX label into the wrong branch.
        if(p.id==='pokemon-osaka'&&/^\s*DX\b/i.test(value.slice(m.index+m[0].length)))continue;
        fragment.append(document.createTextNode(value.slice(cursor,m.index)));
        const link=document.createElement('a');link.className='place-link';link.href=mapsURL(p);link.target='_blank';link.rel='noopener noreferrer';link.title=`Google 地圖・${p.name}・${modeLabel(p.mode)}`;link.dataset.mapPlace=p.id;link.textContent=m[0];fragment.append(link);cursor=m.index+m[0].length;seen.add(p.id);changed=true;
      }
      if(changed){fragment.append(document.createTextNode(value.slice(cursor)));node.replaceWith(fragment);}
    }
  }
}
function blockHTML(b){
  if(b.type==='table')return renderTable(b);
  if(b.type==='heading'){
    const text=b.text?.trim()||'';
    const id=/^QR\s*與憑證速查/.test(text)?'qr-guide'
      :/^ICOCA\s*實體卡怎麼買/.test(text)?'icoca-guide'
      :/^每人行李衣物件數/.test(text)?'packing-counts':'';
    const level=id?3:Math.min(4,Math.max(3,b.level||3));
    return `<h${level}${id?' id="'+id+'"':''}>${b.html||escapeText(b.text)}</h${level}>`;
  }
  if(b.type==='figure' || b.type==='figure-note')return b.text?`<p class="figure-note">${b.html||escapeText(b.text)}</p>`:'';
  return b.html?`<p>${b.html}</p>`:'';
}
function chapter(page) {
  const meta=groupMeta[page];const sections=handbook.sections.filter(s=>s.group===page);
  const toc=sections.map(s=>`<a href="${sectionLink(s)}">${escapeText(s.title)}</a>`).join('');
  const rendered=sections.map(s=>{const maps=routeMaps.filter(m=>m.group===page&&s.title.includes(m.sectionTitle));const intro=maps.filter(m=>!m.afterText).map(routeFigure).join('');const content=s.blocks.map(b=>blockHTML(b)+maps.filter(m=>m.afterText&&(b.text||'').includes(m.afterText)).map(routeFigure).join('')).join('');return `<section id="${s.id}" class="manual-section"><h2>${escapeText(s.title)}</h2>${intro}${content}</section>`;}).join('');
  const dayPlaces=places.filter(p=>p.groups.includes(page)).map(p=>placeForDay(p,page));
  const navigation=dayPlaces.length?`<details class="day-map-links"><summary>${icon('map')}本日地點導航（${dayPlaces.length} 處）</summary><p>點店名以預設方式開啟 Google 地圖；需要切換步行／搭車，可到<a href="#/maps">地圖導航總表</a>。</p><div class="place-chips">${dayPlaces.map(p=>`<a href="${escapeText(mapsURL(p))}" target="_blank" rel="noopener noreferrer" title="${modeLabel(p.mode)}">${escapeText(p.name)} ↗</a>`).join('')}</div></details>`:'';
  app.innerHTML=`<div class="chapter-heading"><p class="eyebrow">${meta.eyebrow}</p><h1>${meta.title}</h1><p>${meta.description}</p><div class="tag-row">${meta.tags.map(t=>`<span class="tag">${t}</span>`).join('')}</div>${meta.photo?photoFigure(meta.photo):''}</div>${navigation}<details class="mobile-toc"><summary>本${page==='before'?'章':'日'}目錄</summary><nav aria-label="章節目錄">${toc}</nav></details><div class="content-layout${page==='quick'?' quick-page':''}"><aside class="chapter-nav"><h2>本章內容</h2><nav aria-label="章節目錄">${toc}</nav></aside><article class="chapter-content">${rendered || '<p class="empty-state">章節整理中。</p>'}</article></div>`;
  addPlaceLinks(app);
}
function credits(){
  app.innerHTML=`<section class="chapter-heading"><p class="eyebrow">SOURCES & PRIVACY</p><h1>照片授權與公開版說明</h1><p>網站根據 ${handbookVersion()} 轉製，保留旅遊操作資訊，私人確認單與公開網站分開保存。</p></section><article class="chapter-content credits-content"><section class="manual-section"><h2>這個網站不會收集什麼</h2><p>不收集護照、訂單、付款卡號或定位，不使用廣告與訪客追蹤。行前清單只存在你的瀏覽器。公開 GitHub Pages 不是私人雲端硬碟，勿把個人憑證提交到儲存庫。</p><h2>照片與插畫</h2><p>手冊內的網友貼文、Google 街景與其他未取得公開重製授權的截圖，沒有重新放上此站；原文參考連結仍在各章。以下風景照片依各自授權使用，插畫與路線圖為本網站繪製。</p><div class="photo-credit-list">${photos.map(p=>`<section class="photo-credit"><img src="${escapeText(p.src||p.remoteUrl||'')}" alt="${escapeText(p.alt)}" loading="lazy" width="600" height="400"><div><h3>${escapeText(p.alt)}</h3><p>作者：${escapeText(p.author)}</p><p><a href="${escapeText(p.sourceUrl)}" target="_blank" rel="noopener noreferrer">原始照片頁</a> · <a href="${escapeText(p.licenseUrl)}" target="_blank" rel="noopener noreferrer">${escapeText(p.license)}</a></p><p>${escapeText(p.changes||'依網頁版面等比例顯示；縮圖與裁切以圖片所在區塊為準。')}</p></div></section>`).join('')}</div><h2>資料時效</h2><p>旅遊資料核對日為 ${handbookDate(handbook.verifiedAt)}，網站整理日為 ${handbookDate(handbook.convertedAt)}；各段仍以其官方來源與當日公告為準。班次為規劃參考，出發前請用指定日期查官方資訊；匯率 1 日圓＝0.22 台幣僅為原手冊預算估值。</p><p>本網站非飯店、航空公司、鐵路或退款業者官方網站。</p></section></article>`;
}
function positionRoute(id) {
  const target=id && document.getElementById(id);
  if(!target || !app.contains(target)){
    window.scrollTo({top:0,behavior:'instant'});
    return;
  }
  target.tabIndex=-1;
  target.focus({preventScroll:true});
  target.scrollIntoView({behavior:'instant',block:'start'});
}
function render(){
  if(!handbook)return;const r=route();currentPage=(r.page==='home'||r.page==='credits'||r.page==='maps'||groupMeta[r.page])?r.page:'home';
  document.querySelectorAll('.day-tabs a').forEach(a=>{const active=a.dataset.page===currentPage;a.classList.toggle('is-active',active);if(active)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');});
  document.title=`${groupMeta[currentPage]?.label || (currentPage==='maps'?'地圖導航':currentPage==='credits'?'授權與公開說明':'旅行總覽')} — 大阪・京都 2027`;
  if(currentPage==='home')home();else if(currentPage==='credits')credits();else if(currentPage==='maps')mapsPage();else chapter(currentPage);
  requestAnimationFrame(()=>positionRoute(r.section));
  const tabs=$('.day-tabs'),active=$('.day-tabs [aria-current="page"]');if(active&&tabs.scrollWidth>tabs.clientWidth)tabs.scrollTo({left:active.offsetLeft-tabs.clientWidth/2+active.clientWidth/2,behavior:'instant'});
  updateConnection();
}
function updateConnection(){const el=$('#connection-status');el.textContent=navigator.onLine?'':'目前離線：已載入的文字仍可查看';el.className='connection-state';}
function search(query){
  const results=$('.search-results');const q=query.trim().toLocaleLowerCase();
  if(!q){results.innerHTML='<p>試試「退稅」「HARUKA」「ICOCA」「早餐」或「HANDS」。</p>';return;}
  const found=searchItems.filter(s=>(s.title+' '+s.text).toLocaleLowerCase().includes(q));
  results.scrollTop=0;
  results.innerHTML=found.length?`<p class="secondary-note">找到 ${found.length} 個相關章節</p>${found.map(s=>{const idx=s.text.toLocaleLowerCase().indexOf(q);const start=Math.max(0,idx-32);return `<a class="search-result" href="${sectionLink(s)}"><small>${groupMeta[s.group]?.label||'手冊'}</small><strong>${escapeText(s.title)}</strong><span>${escapeText(s.text.slice(start,start+140))}…</span></a>`;}).join('')}`:'<p class="empty-state">沒有找到，請換個簡短關鍵字。</p>';
}
document.addEventListener('click',event=>{
  const action=event.target.closest('[data-action]')?.dataset.action;
  if(action==='search'){$('.search-dialog').showModal();search('');$('#handbook-search').value='';$('#handbook-search').focus();}
  if(action==='close-search')$('.search-dialog').close();
  if(action==='print')window.print();
  if(action==='top')window.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
  if(event.target.closest('.search-result'))$('.search-dialog').close();
  if(event.target.closest('.mobile-toc a'))$('.mobile-toc').open=false;
  const internal=event.target.closest('a[href^="#"]');
  if(internal&&!event.defaultPrevented&&!event.ctrlKey&&!event.metaKey&&!event.altKey&&!event.shiftKey){
    if(internal.classList.contains('skip-link')){
      event.preventDefault();
      const main=$('#main-content');
      main.focus({preventScroll:true});
      main.scrollIntoView({behavior:'instant',block:'start'});
    }else if(internal.hash===location.hash){
      event.preventDefault();
      positionRoute(route().section);
    }
  }
  const filter=event.target.closest('[data-map-filter]');if(filter){mapsFilter=filter.dataset.mapFilter;document.querySelectorAll('[data-map-filter]').forEach(b=>b.setAttribute('aria-pressed',String(b===filter)));mapsCards();}
});
document.addEventListener('change',event=>{if(!event.target.matches('[data-check]'))return;let state={};try{state=JSON.parse(localStorage.getItem(PREP_STORAGE_KEY)||'{}');state[event.target.dataset.check]=event.target.checked;localStorage.setItem(PREP_STORAGE_KEY,JSON.stringify(state));}catch{}});
$('#handbook-search').addEventListener('input',event=>search(event.target.value));
document.addEventListener('input',event=>{if(event.target.id==='place-search')mapsCards();});
$('.search-dialog').addEventListener('click',e=>{if(e.target===$('.search-dialog'))$('.search-dialog').close();});
window.addEventListener('hashchange',render);
window.addEventListener('online',updateConnection);window.addEventListener('offline',updateConnection);
window.addEventListener('scroll',()=>{$('.back-to-top').hidden=window.scrollY<600;},{passive:true});
async function init(){
  try{
    const response=await fetch('assets/data/handbook.json',{cache:'no-store'});if(!response.ok)throw new Error('手冊檔案讀取失敗');handbook=await response.json();
    const sourceStatus=$('.source-status');if(sourceStatus)sourceStatus.innerHTML=sourceStatusHTML();
    try{const p=await fetch('assets/data/photo-credits.json',{cache:'no-store'});if(p.ok){const data=await p.json();photos=Array.isArray(data)?data:(data.photos||[]);}}catch{}
    try{const p=await fetch('assets/data/places.json',{cache:'no-store'});if(p.ok)places=await p.json();}catch{}
    try{const p=await fetch('assets/data/route-maps.json',{cache:'no-store'});if(p.ok)routeMaps=await p.json();}catch{}
    searchItems=handbook.sections.map(s=>({...s,text:s.blocks.map(b=>b.text||stripHTML(b.html||'')).join(' ')}));
    render();
    if('serviceWorker' in navigator && location.protocol!=='file:')navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).then(registration=>registration.update()).catch(()=>{});
  }catch(error){app.innerHTML='<div class="empty-state"><h1>暫時無法載入手冊</h1><p>第一次開啟需要網路。請重新整理，或稍後再試。</p><button class="button button--primary" onclick="location.reload()">重新載入</button></div>';console.error(error);}
}
init();
