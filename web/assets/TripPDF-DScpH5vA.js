const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/maplibre-DGr2iC1z.js","assets/maplibre-gl-BvM0ypJm.js","assets/rolldown-runtime-vfrPO-fZ.js","assets/VectorBasemap-BKH8JwYr.js","assets/vendor-react-B0OdGgUs.js","assets/tilePrefetcher-CeoTLu71.js","assets/platform-DQ2-nkjr.js","assets/vendor-core-9NeJX10N.js","assets/dist-Df2lF_67.js","assets/networkMode-2KmDKmHB.js","assets/client-D4S7uKu8.js","assets/definitions-DlpntO5o.js","assets/maplibre-4BNucudu.css"])))=>i.map(i=>d[i]);
import{i as e}from"./rolldown-runtime-vfrPO-fZ.js";import{Dt as t,Is as n,M as r,Ra as i,T as a,hu as o,st as s,uu as c}from"./client-D4S7uKu8.js";import{a as l}from"./dayLabel-gYFw3NE7.js";import{f as u}from"./coincidentPlaces-BfnmYKJY.js";import{a as d,c as f,d as p,i as m,s as h}from"./dayMerge-BcbohJcw.js";import{o as g}from"./platform-DQ2-nkjr.js";import{_r as _,vr as v,yr as y}from"./TripJournalLinkSection-Dve_nKYH.js";import{c as b,i as x,m as S,s as C}from"./formatters-G82Xo01d.js";import{i as ee}from"./settingsStore-D3XPayxS.js";import{j as te,nt as ne}from"./authStore-BybqX-VD.js";import{b as re,o as ie,r as ae,t as oe}from"./tripRouteLabels-CYeJlvuV.js";import{t as se}from"./planCosts-DingMo5z.js";import{n as ce}from"./units-D2G6-TjJ.js";import{i as le,n as ue,r as de,t as w}from"./countryShapes-Bha1VkvN.js";import{T as fe,x as T}from"./VectorBasemap-BKH8JwYr.js";import{s as E}from"./glProviders-vMap2mMT.js";import{i as pe}from"./useExchangeRates-DWmOmjdu.js";import{_ as me,g as he,h as D,t as O}from"./vendor-react-B0OdGgUs.js";import{t as k}from"./SafeMarkdown-DfjUL-Ro.js";import{r as ge}from"./categoryIcons-BSmuKpZN.js";import{Bt as _e,Ci as A,F as ve,H as j,Hr as ye,Hs as M,Js as be,Mi as N,Os as xe,Pi as Se,Pr as P,Rn as F,Rt as I,Un as L,Wr as Ce,Za as we,_t as R,bi as Te,bs as Ee,dn as z,dr as De,g as Oe,h as ke,ht as Ae,ii as je,is as Me,ma as B,mn as Ne,mt as V,ns as Pe,ot as Fe,q as H,qi as Ie,so as U,ts as Le,v as W,vo as Re,xa as ze,xs as Be,xt as Ve,zr as He}from"./vendor-icons-eHq4juAM.js";import{N as Ue,P as We,V as Ge}from"./index-BsUmFEQy.js";function G(e,t=!0){try{let n=localStorage.getItem(e);return n===null?t:n!==`0`}catch{return t}}function Ke(e,t){try{localStorage.setItem(e,t?`1`:`0`)}catch{}}var qe=`trek_pdf_page_break_per_day`,Je=`trek_pdf_transport_notes`,Ye=`trek_pdf_large_text`,Xe=`trek_pdf_photos`,Ze=`trek_pdf_overview`,Qe=`trek_pdf_coordinates`,$e=`trek_pdf_details`,et=`position:relative;width:44px;height:24px;min-width:44px;flex-shrink:0;border-radius:12px;border:none;padding:0;cursor:pointer;transition:background 0.2s;`,tt=`position:absolute;top:2px;width:20px;height:20px;border-radius:50%;background:white;transition:left 0.2s;box-shadow:0 1px 3px rgba(0,0,0,0.2);`,nt=e=>e?`var(--accent, #111827)`:`var(--border-primary, #d1d5db)`,rt=e=>e?`22px`:`2px`,it=`display:flex;align-items:center;gap:5px;font-size:12px;font-weight:500;color:var(--text-muted);background:none;border:none;cursor:pointer;padding:4px 8px;border-radius:6px;font-family:inherit`;function at(e,t){return e==null||!g()?{html:`<button type="button" id="pdf-print-btn" style="${it}">${i(t(`pdf.saveAsPdf`))}</button>`,hint:null}:{html:`<a id="pdf-safari-link" href="${i(y(e))}" target="_blank" rel="noopener" style="${it};text-decoration:none">${i(t(`pdf.openInSafari`))}</a>`,hint:t(`pdf.safariHint`)}}function ot({html:e,title:t,tripId:n,tr:r,breaksPerDay:a,showTransportNotes:o,hasTransportNotes:s,largeText:c,photos:l,overview:u,coordinates:d,details:f}){let p=document.createElement(`div`);p.id=`pdf-preview-overlay`,p.style.cssText=`position:fixed;inset:0;background:var(--overlay);z-index:var(--z-modal);display:flex;align-items:center;justify-content:center;padding:8px;`,p.onclick=e=>{e.target===p&&p.remove()};let m=document.createElement(`div`);m.style.cssText=`width:100%;max-width:1000px;height:95vh;background:var(--bg-card);border-radius:12px;overflow:hidden;display:flex;flex-direction:column;box-shadow:0 20px 60px rgba(0,0,0,0.3);`;let h=at(n,r),g=document.createElement(`div`);g.style.cssText=`display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;padding:10px 16px;border-bottom:1px solid var(--border-primary);flex-shrink:0;`,g.innerHTML=`
    <span style="font-size:13px;font-weight:600;color:var(--text-primary);min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${i(t)}</span>
    <div style="display:flex;align-items:center;justify-content:flex-end;gap:8px">
      ${h.html}
      <button type="button" id="pdf-close-btn" style="background:none;border:none;cursor:pointer;color:var(--text-faint);display:flex;padding:4px;border-radius:6px">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
      </button>
    </div>
  `;let _=document.createElement(`div`);_.id=`pdf-settings-row`,_.style.cssText=`display:flex;align-items:center;flex-wrap:wrap;gap:8px 18px;padding:8px 16px;border-bottom:1px solid var(--border-primary);background:var(--bg-secondary);flex-shrink:0;`,_.innerHTML=[K(`pdf-daybreak-toggle`,r(`pdf.pageBreakPerDay`),a),K(`pdf-large-text-toggle`,r(`pdf.largeText`),c),`<span aria-hidden="true" style="width:1px;align-self:stretch;background:var(--border-primary)"></span>`,K(`pdf-overview-toggle`,r(`pdf.showOverview`),u),K(`pdf-photos-toggle`,r(`pdf.showPhotos`),l),K(`pdf-coordinates-toggle`,r(`collections.coordinates`),d),K(`pdf-details-toggle`,r(`pdf.showDetails`),f),s?K(`pdf-transport-notes-toggle`,r(`pdf.transportNotes`),o):``].join(``);let v=document.createElement(`iframe`);if(v.style.cssText=`flex:1;width:100%;border:none;`,v.sandbox=`allow-same-origin allow-modals`,v.srcdoc=e,m.appendChild(g),m.appendChild(_),h.hint){let e=document.createElement(`p`);e.id=`pdf-safari-hint`,e.style.cssText=`margin:0;padding:8px 16px;font-size:12px;line-height:1.4;color:var(--text-muted);background:var(--bg-secondary);border-bottom:1px solid var(--border-primary);flex-shrink:0;`,e.textContent=h.hint,m.appendChild(e)}m.appendChild(v),p.appendChild(m),document.body.appendChild(p);let y=g.querySelector(`#pdf-close-btn`);y&&(y.onclick=()=>p.remove());let b=g.querySelector(`#pdf-print-btn`);b&&(b.onclick=()=>{v.contentWindow?.print()});let x=(e,t,n,r)=>st(_,e,e=>{Ke(t,e),v.contentDocument?.body.classList.toggle(n,r?e:!e)});x(`pdf-daybreak-toggle`,qe,`pdf-flow`,!1),x(`pdf-transport-notes-toggle`,Je,`pdf-no-transport-notes`,!1),x(`pdf-large-text-toggle`,Ye,`pdf-large-text`,!0),x(`pdf-overview-toggle`,Ze,`pdf-no-overview`,!1),x(`pdf-photos-toggle`,Xe,`pdf-no-photos`,!1),x(`pdf-coordinates-toggle`,Qe,`pdf-no-coords`,!1),x(`pdf-details-toggle`,$e,`pdf-no-details`,!1)}function K(e,t,n){return`<span style="display:inline-flex;align-items:center;gap:8px;white-space:nowrap">
      <label for="${e}" style="font-size:12px;color:var(--text-muted);cursor:pointer;user-select:none">${i(t)}</label>
      <button id="${e}" type="button" role="switch" aria-checked="${n}" aria-label="${i(t)}" style="${et} background:${nt(n)}">
        <span style="${tt} inset-inline-start:${rt(n)}"></span>
      </button>
    </span>`}function st(e,t,n){let r=e.querySelector(`#${t}`);r&&(r.onclick=()=>{let e=r.getAttribute(`aria-checked`)!==`true`;r.setAttribute(`aria-checked`,String(e)),r.style.background=nt(e);let t=r.firstElementChild;t&&(t.style.insetInlineStart=rt(e)),n(e)})}var ct=`#eef3f7`,lt=`#ffffff`,ut=`#c9d3dc`,dt=`#ffffff`,ft=`#334155`,pt=`#64748b`,mt=40075016.686,ht=e=>/^#[0-9a-f]{6}$/i.test(e)?e:`#0a84ff`;function gt(e){let t=10**Math.floor(Math.log10(e)),n=e/t;return(n>=5?5:n>=2?2:1)*t}function _t(e,t){let{width:n,height:r}=t,i=e.filter(e=>[...e.lines,...e.tourLines??[]].some(e=>e.length>1)),a=i.flatMap(e=>[...e.lines,...e.tourLines??[]].flat()).map(([e,t])=>le(t,e));if(a.length<2)return null;let o=1/0,s=1/0,c=-1/0,l=-1/0;for(let e of a)e.x<o&&(o=e.x),e.x>c&&(c=e.x),e.y<s&&(s=e.y),e.y>l&&(l=e.y);let u=(e,t)=>{let n=Math.max(t-e,.08),r=(e+t)/2,i=n/2*1.18;return[r-i,r+i]};[o,c]=u(o,c),[s,l]=u(s,l);let d=Math.min(n/(c-o),r/(l-s)),f=(n-(c-o)*d)/2-o*d,p=(r-(l-s)*d)/2-s*d,m=(e,t)=>{let n=le(t,e);return[n.x*d+f,n.y*d+p]},h=e=>Math.round(e*10)/10,g=-f/d,_=(n-f)/d,v=-p/d,y=(r-p)/d,b=[];for(let e of Object.values(w))ue(e).some(([e,t,n,r])=>e<=_&&n>=g&&t<=y&&r>=v)&&b.push(de(e));let x=(Math.atan(Math.exp(-((s+l)/2)*Math.PI/180))-Math.PI/4)*2,S=mt*Math.cos(x)/360/d;return vt(n,r,`<rect width="${n}" height="${r}" fill="${ct}"/><g transform="translate(${h(f)} ${h(p)}) scale(${d})" fill="${lt}" stroke="${ut}" stroke-width="1" vector-effect="non-scaling-stroke">`+b.map(e=>`<path d="${e}"/>`).join(``)+`</g>`+xt(i,{project:m,width:n,height:r,metresPerPx:S,formatDistance:t.formatDistance}))}var vt=(e,t,n)=>`<svg class="trip-map-svg" viewBox="0 0 ${e} ${t}" width="${e}" height="${t}" xmlns="http://www.w3.org/2000/svg" role="img">${n}</svg>`,yt=.35;function bt(e,t){let n=e=>Math.round(e*10)/10,r=[];for(let[i,a]of e){let[e,o]=t(i,a),s=[n(e),n(o)],c=r[r.length-1];c&&c[0]===s[0]&&c[1]===s[1]||r.push(s)}let i=new Uint8Array(r.length);i[0]=1,i[r.length-1]=1;let a=[[0,r.length-1]];for(let e=a.pop();e;e=a.pop()){let[t,n]=e;if(n-t<2)continue;let[o,s]=r[t],[c,l]=r[n],u=c-o,d=l-s,f=Math.hypot(u,d),p=-1,m=0;for(let e=t+1;e<n;e++){let[t,n]=r[e],i=f===0?Math.hypot(t-o,n-s):Math.abs(d*t-u*n+c*s-l*o)/f;i>m&&(m=i,p=e)}p<0||m<=yt||(i[p]=1,a.push([t,p],[p,n]))}return r.filter((e,t)=>i[t]).map(e=>e.join(`,`)).join(` `)}function xt(e,t){let{project:n,width:r,height:i,metresPerPx:a}=t,o=e=>Math.round(e*10)/10,s=e.filter(e=>[...e.lines,...e.tourLines??[]].some(e=>e.length>1)),c=s.flatMap(e=>e.lines.filter(e=>e.length>1).map(t=>{let r=bt(t,n);return`<polyline points="${r}" fill="none" stroke="${ht(e.color.casing)}" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/><polyline points="${r}" fill="none" stroke="${ht(e.color.line)}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>`})),l=s.flatMap(e=>(e.tourLines??[]).filter(e=>e.length>1).map(e=>{let t=bt(e,n);return`<polyline points="${t}" fill="none" stroke="#ffffff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><polyline points="${t}" fill="none" stroke="#14805e" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>`})),u=s.flatMap(e=>e.lines.filter(e=>e.length>1).flatMap(e=>[e[0],e[e.length-1]].map(([e,t])=>{let[r,i]=n(e,t).map(o);return`<circle cx="${r}" cy="${i}" r="2.6" fill="${ft}" stroke="${dt}" stroke-width="1.2"/>`}))),d=gt(r*.25*a/1e3),f=o(d*1e3/a),p=i-16,m=f>8&&f<r*.6?`<g stroke="${pt}" stroke-width="1.2" fill="none"><path d="M16 ${p-4}V${p}H${16+f}V${p-4}"/></g><text x="${16+f+6}" y="${p+1}" font-size="9" fill="${pt}" font-family="Poppins, system-ui, sans-serif">${St(t.formatDistance(d))}</text>`:``;return c.join(``)+l.join(``)+u.join(``)+m}function St(e){return String(e).replace(/[&<>]/g,e=>e===`&`?`&amp;`:e===`<`?`&lt;`:`&gt;`)}var Ct=6e3,wt=40075016.686;async function Tt(e,n){let{width:r,height:i}=n,a=e.filter(e=>[...e.lines,...e.tourLines??[]].some(e=>e.length>1)),o=a.flatMap(e=>[...e.lines,...e.tourLines??[]].flat());if(o.length<2||!fe())return null;let c=null,l=null;try{let e=(await t(()=>s(()=>import(`./maplibre-DGr2iC1z.js`),__vite__mapDeps([0,1,2,3,4,5,6,7,8,9,10,11,12])))).default,u=document.createElement(`div`);c=u,u.style.cssText=`position:fixed;left:-10000px;top:0;width:${r}px;height:${i}px;pointer-events:none;`,document.body.appendChild(u);let d=new e.LngLatBounds;for(let[e,t]of o)d.extend([t,e]);let f=T(()=>new e.Map({container:u,style:E(`maplibre-gl`,n.style),bounds:d,fitBoundsOptions:{padding:42,animate:!1},interactive:!1,attributionControl:!1,canvasContextAttributes:{preserveDrawingBuffer:!0,antialias:!0},fadeDuration:0}));if(!f||(l=f,!await new Promise(e=>{let t=setTimeout(()=>e(!1),Ct),n=n=>{clearTimeout(t),e(n)};f.once(`idle`,()=>n(!0)),f.once(`error`,()=>n(!1))})))return null;let p=(e,t)=>{let n=f.project([t,e]);return[n.x,n.y]},m=wt*Math.cos(f.getCenter().lat*Math.PI/180)/(512*2**f.getZoom()),h=f.getCanvas().toDataURL(`image/png`);return h.startsWith(`data:image/png`)?vt(r,i,`<image href="${h}" x="0" y="0" width="${r}" height="${i}" preserveAspectRatio="none"/>`+xt(a,{project:p,width:r,height:i,metresPerPx:m,formatDistance:n.formatDistance})):null}catch(e){return console.warn(`[tripPdfMap] the basemap could not be rendered; falling back to outlines`,e),null}finally{l?.remove(),c?.remove()}}var Et={width:720,height:420};async function Dt(e,{tripId:t,unit:n,options:r={}}){let i=await ie({...e,viasByDay:r.viasByDay,tourStageStops:r.tourStageStops},{profile:`driving`,tripId:t,unit:n,signal:r.signal,onProgress:r.onProgress}).catch(e=>(console.warn(`[tripPdfMap] routing the trip failed; the export continues without a map`,e),null));if(!i)return{route:null,mapSvg:null};let a={...Et,formatDistance:e=>ce(e,n)},o=ee.getState().settings.maplibre_style,s=await Tt(i.days,{...a,style:o})??_t(i.days,a);return!s&&Object.values(e.assignments).some(e=>e?.length)&&console.warn(`[tripPdfMap] no map drawn: ${i.days.length} of ${e.days.length} day(s) produced a route. A day needs two located stops, or one located stop with an accommodation either side of it.`),{route:i,mapSvg:s}}var Ot=e(he(),1),kt=e(D(),1),At=O();function jt(){let e=document.createElement(`div`),t=(0,kt.createRoot)(e),n=new Map;return{html:r=>{let i=n.get(r);return i===void 0?((0,Ot.flushSync)(()=>t.render((0,At.jsx)(k,{children:r}))),n.set(r,e.innerHTML),e.innerHTML):i},dispose:()=>t.unmount()}}function Mt(){let e=jt();return{row:t=>`<div class="info-row"><span class="info-spacer"></span><div class="info-text muted md">${e.html(t)}</div></div>`,html:e.html,dispose:e.dispose}}var Nt=`
  .info-text.md { min-width: 0; overflow-wrap: anywhere; }
  .note-time.md, .day-intro.md { white-space: normal; }
  .md > :first-child { margin-top: 0; }
  .md > :last-child { margin-bottom: 0; }
  .md p, .md ul, .md ol, .md table, .md blockquote, .md pre { margin: 0 0 4px; }
  .md ul, .md ol { padding-inline-start: 14px; }
  .md h1, .md h2, .md h3, .md h4, .md h5, .md h6 { font-size: 1.1em; font-weight: 700; margin: 4px 0 2px; }
  .md table { border-collapse: collapse; }
  .md th, .md td { border: 1px solid #e2e8f0; padding: 2px 5px; text-align: start; }
  .md code { font-family: ui-monospace, monospace; font-size: calc(8.5px * var(--pdf-text, 1)); }
  .md a { color: inherit; text-decoration: underline; }
  .md blockquote { border-inline-start: 2px solid #e2e8f0; padding-inline-start: 6px; }
`,Pt=222,Ft=.72,It=3,Lt=1e4,Rt=20971520;async function zt(e,t,n=Pt){let r=new Map,i=[...new Set(e)].filter(Bt);return i.length===0||!Vt()||await Promise.all(Array.from({length:Math.min(It,i.length)},async()=>{for(let e=i.shift();e!==void 0&&!t?.aborted;e=i.shift()){let i=await Ht(e,n,t);i&&r.set(e,i)}})),r}function Bt(e){try{return new URL(e,window.location.origin).origin===window.location.origin}catch{return!1}}function Vt(){return typeof createImageBitmap==`function`&&document.createElement(`canvas`).getContext(`2d`)!==null}async function Ht(e,t,n){let r=await Ut(e,t*2,n);if(!r)return null;try{return qt(r,t)}finally{r.close()}}async function Ut(e,t,n){let r=new AbortController,i=()=>r.abort(),a=setTimeout(i,Lt);n?.addEventListener(`abort`,i);try{let n=await fetch(e,{signal:r.signal});if(!n.ok||Number(n.headers.get(`content-length`)??0)>Rt)return null;let i=await n.blob();return!i.type.startsWith(`image/`)||i.size>Rt?null:await createImageBitmap(i,{resizeHeight:t,resizeQuality:`medium`})}catch{return null}finally{clearTimeout(a),n?.removeEventListener(`abort`,i)}}var Wt=1240,q=1754,Gt=.82;async function Kt(e,t,n){if(!Bt(e)||!Vt())return null;let r=await Ut(e,q,n);if(!r)return null;try{let e=document.createElement(`canvas`);e.width=Wt,e.height=q;let n=e.getContext(`2d`);if(!n)return null;let i=Math.max(Wt/r.width,q/r.height),a=r.width*i,o=r.height*i;n.drawImage(r,(Wt-a)/2,(q-o)/2,a,o);let s=n.createLinearGradient(0,0,0,q);for(let[e,n]of t)s.addColorStop(e,`rgba(10, 10, 14, ${n})`);n.fillStyle=s,n.fillRect(0,0,Wt,q);let c=e.toDataURL(`image/jpeg`,Gt);return c.startsWith(`data:image/jpeg`)?c:null}catch{return null}finally{r.close()}}function qt(e,t){let n=t/Math.min(e.width,e.height);if(!Number.isFinite(n)||n>=1)return null;let r=document.createElement(`canvas`);r.width=Math.max(1,Math.round(e.width*n)),r.height=Math.max(1,Math.round(e.height*n));let i=r.getContext(`2d`);if(!i)return null;i.fillStyle=`white`,i.fillRect(0,0,r.width,r.height),i.drawImage(e,0,0,r.width,r.height);let a=r.toDataURL(`image/jpeg`,Ft);return a.startsWith(`data:image/jpeg`)?a:null}function J(e){return e==null||e===``?``:String(e).replace(/&/g,`&amp;`).replace(/</g,`&lt;`).replace(/>/g,`&gt;`).replace(/"/g,`&quot;`)}function Jt(e){return e.replace(/["'()\\\s]/g,e=>`%`+(e.codePointAt(0)??0).toString(16).padStart(2,`0`))}function Y(e,t){return/^#[0-9a-f]{6}$/i.test(String(e))?String(e):t}function Yt(e){return e?e.startsWith(`http://`)||e.startsWith(`https://`)||e.startsWith(`data:`)?e:window.location.origin+(e.startsWith(`/`)?``:`/`)+e:null}function Xt(e){return e?e.startsWith(`https://`)||e.startsWith(`http://`)?e:e.startsWith(`/api/maps/place-photo/`)||/\.(jpe?g|png|gif|webp|bmp|tiff?)(\?.*)?$/i.test(e)?Yt(e):null:null}function X(e,t){return e?new Date(e+`T00:00:00Z`).toLocaleDateString(t,{weekday:`short`,day:`numeric`,month:`short`,timeZone:`UTC`}):``}function Zt(e,t){let n=e.filter(e=>e.date).sort((e,t)=>(e.day_number??0)-(t.day_number??0));if(!n.length)return null;let r=new Date(n[0].date+`T00:00:00Z`),i=new Date(n[n.length-1].date+`T00:00:00Z`);return`${r.toLocaleDateString(t,{day:`numeric`,month:`long`,timeZone:`UTC`})} – ${i.toLocaleDateString(t,{day:`numeric`,month:`long`,year:`numeric`,timeZone:`UTC`})}`}function Qt(e){try{return new URL(/^https?:\/\//i.test(e)?e:`https://${e}`).host.replace(/^www\./,``)}catch{return e}}var $t=e(me(),1);function Z(e,t,n=1.9){return u((0,$t.createElement)(e,{size:t,strokeWidth:n,color:`currentColor`,"aria-hidden":`true`}))}var en={pin:P,coords:we,clock:Re,duration:N,price:ke,star:R,phone:L,web:Ie,mail:He,hours:V,people:W,note:Ae,tag:Fe,route:Ne,bed:be,checkIn:Ce,checkOut:ye,key:Te};function Q(e,t=10){return Z(en[e],t)}var tn={FileText:ze,Info:A,Clock:Re,MapPin:P,Navigation:De,Train:j,Plane:F,Bus:Be,Car:Le,Ship:_e,Coffee:U,Ticket:H,Star:R,Heart:Se,Camera:Me,Flag:B,Lightbulb:je,AlertTriangle:ve,ShoppingBag:I,Bookmark:xe};function nn(e,t=13){return Z(e&&tn[e]||ze,t)}var rn={flight:F,train:j,bus:Be,car:Le,taxi:Pe,bicycle:M,cruise:_e,ferry:z,cable_car:Ee,transport_other:Ne,restaurant:Oe,event:H,tour:W,parking:Ve,other:ze};function an(e,t=14){return Z(e&&rn[e]||H,t)}var on={flight:`#3b82f6`,train:`#0891b2`,bus:`#059669`,car:`#64748b`,taxi:`#ca8a04`,bicycle:`#65a30d`,cruise:`#0284c7`,ferry:`#0d9488`,cable_car:`#dc2626`,transport_other:`#64748b`,restaurant:`#e11d48`,event:`#d97706`,tour:`#059669`,parking:`#2563eb`,other:`#64748b`};function sn(e){return e&&on[e]||on.flight}function cn(e,t=22){return Z(ge(e),t,1.7)}var ln=`#6b6b75`;function un(e){if(!e.metadata)return{};try{let t=typeof e.metadata==`string`?JSON.parse(e.metadata):e.metadata;return t&&typeof t==`object`?t:{}}catch{return{}}}var $=e=>typeof e==`string`||typeof e==`number`?String(e):``;function dn(e){if(typeof e!=`number`||!Number.isFinite(e)||e<=0)return null;let t=Math.round(e),n=Math.floor(t/60),r=t%60;return n===0?`${r} min`:r===0?`${n} h`:`${n} h ${r} min`}function fn(e,t){return`<div class="tl-time">${e?`<span class="tl-start">${J(e)}</span>`:``}${t?`<span class="tl-end">${J(t)}</span>`:``}</div>`}function pn(e,t,n,r,i=``){return`<li class="tl-item tl-${e}"${i?` style="${i}"`:``}>${t}<div class="tl-rail"><span class="tl-marker">${n}</span></div><div class="tl-body">${r}</div></li>`}function mn(e,t,n){if(t===`single`)return null;let r=t===`start`,i=t===`end`;return e.type===`flight`?n(`reservations.span.${r?`departure`:i?`arrival`:`inTransit`}`):e.type===`car`?n(`reservations.span.${r?`pickup`:i?`return`:`active`}`):e.type===`parking`?n(`reservations.span.${r?`dropOff`:i?`pickup`:`ongoing`}`):n(`reservations.span.${r?`start`:i?`end`:`ongoing`}`)}function hn(e,t){return(e.endpoints||[]).slice().sort((e,t)=>(e.sequence??0)-(t.sequence??0)).map(e=>t===`code`&&e.code||e.name||``).filter(Boolean)}function gn(e,t){let n=un(e),r=(e,t)=>e||t?[e,t].filter(Boolean).join(` → `):``,i=e=>$(e)?`${t(`reservations.meta.seat`)} ${$(e)}`:``,a=e=>$(e)?`${t(`reservations.meta.platform`)} ${$(e)}`:``,o=(e,t,n=``)=>({route:e,facts:t.map($).filter(Boolean),code:$(n)}),s=e=>e.filter(e=>e.route||e.facts.length||e.code);if(e.__leg){let t=e.__leg,n=(Ge(e.type)?We(e):Ue(e))[t.index];return s([o(r(t.from,t.to),[t.airline,t.flight_number,t.train_number,a(t.platform),i(t.seat)],n?.confirmation_number)])}if(e.type===`flight`){let t=Ue(e);if(t.length>1)return s(t.map(e=>o(r(e.from,e.to),[e.airline,e.flight_number,i(e.seat)],e.confirmation_number)));let a=hn(e,`code`);return s([o(a.length>=2?a.join(` → `):r($(n.departure_airport),$(n.arrival_airport)),[n.airline,n.flight_number,i(n.seat)])])}if(e.type===`train`){let t=We(e);if(t.length>1)return s(t.map(e=>o(r(e.from,e.to),[e.train_number,a(e.platform),i(e.seat)],e.confirmation_number)));let c=hn(e,`code`);return s([o(c.length>=2?c.join(` → `):``,[n.train_number,a(n.platform),i(n.seat)])])}if(e.type===`car`){let t=hn(e,`name`).filter((e,t,n)=>e!==n[t-1]);return new Set(t).size>=2?[o(t.join(` → `),[])]:[]}return e.type===`restaurant`?$(n.party_size)?[{...o(``,[]),people:$(n.party_size)}]:[]:e.type===`event`?s([o(``,[n.venue])]):e.type===`tour`?s([o(``,[n.operator])]):[]}function _n(e){return`<div class="note-line">${e.route?`<span class="route">${J(e.route)}</span>`:``}${e.people?`<span class="chip">${Q(`people`,9)}${J(e.people)}</span>`:``}${e.facts.map(e=>`<span class="chip">${J(e)}</span>`).join(``)}${e.code?`<span class="code-chip">${Q(`key`,9)}${J(e.code)}</span>`:``}</div>`}function vn(e,t){return gn(e,t).map(_n).join(``)}function yn(e,t,n,r){let{tr:i,fmtTime:a}=n,o=h(e,t.id),s=mn(e,o,i),c=a(S(m(e,t.id)).time),l=o===`single`?a(S(e.reservation_end_time).time):``,u=typeof e.notes==`string`?e.notes.trim():``;u&&(r.transportNote=!0);let d=un(e),f=e.location||$(d.location),p=e.status===`confirmed`?i(`reservations.confirmed`):e.status===`pending`?i(`reservations.pending`):``,g=Y(sn(e.type),ln),_=[e.confirmation_number?`<span class="code-chip note-code">${Q(`key`,9)}${J(e.confirmation_number)}</span>`:``,p?`<span class="chip">${J(p)}</span>`:``].filter(Boolean),v=`<div class="note-card booking-card">
    <span class="note-icon">${an(e.type)}</span>
    <div class="note-body">
      ${s?`<div class="note-kicker">${J(s)}</div>`:``}
      <div class="note-text">${J(e.title)}</div>
      ${gn(e,i).map(_n).join(``)}
      ${f?`<div class="note-time">${J(f)}</div>`:``}
      ${_.length?`<div class="note-extra">${_.join(``)}</div>`:``}
      ${u?`<div class="note-time transport-note md">${n.markdownHtml(u)}</div>`:``}
    </div>
  </div>`;return pn(`booking`,fn(c,l),an(e.type,11),v,`--kind:${g}`)}function bn(e,t){let n=e.color?Y(e.color,``):``,r=typeof e.time==`string`?e.time.trim():``,i=`<div class="note-card${n?` note-tinted`:``}"${n?` style="--note:${n}"`:``}>
    <span class="note-icon">${nn(e.icon)}</span>
    <div class="note-body"><div class="note-text">${J(e.text)}</div>${r?`<div class="note-time md">${t.markdownHtml(r)}</div>`:``}</div>
  </div>`;return pn(`note`,fn(``,``),``,i)}function xn(e,t,r){let i=n(e.opening_hours);if(!i||!t.date)return null;let a=i[(new Date(t.date+`T00:00:00Z`).getUTCDay()+6)%7];return a?a.closed?r.tr(`inspector.closed`):!a.open&&!a.close?null:[r.fmtTime(a.open),r.fmtTime(a.close)].filter(Boolean).join(` – `):null}function Sn(e,t){let n=[],r=dn(e.duration_minutes);r&&n.push(`<span class="chip">${Q(`duration`,9)}${J(r)}</span>`);let i=Number(e.price);if(Number.isFinite(i)&&i>0&&n.push(`<span class="chip chip-green">${Q(`price`,9)}${J(C(i,e.currency||t.tripCurrency,t.locale||`en`))}</span>`),typeof e.rating_avg==`number`&&e.rating_avg>0){let t=e.rating_count?` (${e.rating_count})`:``;n.push(`<span class="chip chip-rating">${Q(`star`,9)}${e.rating_avg.toFixed(1)}${t}</span>`)}for(let t of e.tags||[])t.name&&n.push(`<span class="chip chip-tag" style="--tag:${Y(t.color,ln)}">${J(t.name)}</span>`);return n}function Cn(e,t,n,r){let i=[],a=xn(e,n,r);a&&i.push(`<span class="detail">${Q(`hours`,9)}${J(r.tr(`inspector.openingHours`))} ${J(a)}</span>`),e.phone&&i.push(`<span class="detail">${Q(`phone`,9)}${J(e.phone)}</span>`),e.website&&i.push(`<span class="detail">${Q(`web`,9)}${J(Qt(e.website))}</span>`),e.email&&i.push(`<span class="detail">${Q(`mail`,9)}${J(e.email)}</span>`);let o=(t.participants||[]).map(e=>e.username).filter(Boolean);return o.length&&i.push(`<span class="detail">${Q(`people`,9)}${J(r.tr(`inspector.participants`))}: ${J(o.join(`, `))}</span>`),i}function wn(e,t,n,r){let i={...r.placesById.get(e.place.id),...e.place},a=r.categories.find(e=>e.id===i.category_id),o=Y(a?.color,ln),s=r.photoOf(e.place),c=s?`<img class="place-thumb" src="${J(s)}" alt="" />`:`<div class="place-thumb-fallback">${cn(a?.icon)}</div>`,l=Sn(i,r),u=Cn(i,e,n,r),d=i.lat!=null&&i.lng!=null,f=[i.notes,i.reservation_notes,e.notes].filter(e=>typeof e==`string`&&e.trim()!==``),p=`<div class="place-card" style="--cat:${o}">
    ${c}
    <div class="place-info">
      <div class="place-name-row">
        <span class="place-name">${J(i.name)}</span>
        ${a?`<span class="cat-badge">${J(a.name)}</span>`:``}
      </div>
      ${l.length?`<div class="facts">${l.join(``)}</div>`:``}
      ${i.address?`<div class="info-row">${Q(`pin`)}<span class="info-text">${J(i.address)}</span></div>`:``}
      ${d?`<div class="info-row coords">${Q(`coords`)}<span class="info-text muted">${Number(i.lat).toFixed(5)}, ${Number(i.lng).toFixed(5)}</span></div>`:``}
      ${i.description?`<div class="place-text">${r.markdown(i.description)}</div>`:``}
      ${f.map(e=>`<div class="place-note">${r.markdown(e)}</div>`).join(``)}
      ${u.length?`<div class="details">${u.join(``)}</div>`:``}
    </div>
  </div>`;return pn(`place`,fn(r.fmtTime(i.place_time),r.fmtTime(i.end_time)),String(t),p)}function Tn(e,t,n){if(!e.length)return``;let r=e.map(e=>{let r=t.id===e.start_day_id,i=t.id===e.end_day_id,a=e.place_name||e.reservation_title||``,o=Xt(e.place_image),s=`<span class="stay-media">${o?`<img src="${J(o)}" alt="" />`:Q(i?`checkOut`:r?`checkIn`:`bed`,16)}</span>`;if(!r&&!i)return`<div class="day-accommodation stay-quiet">${s}<div class="stay-main">
        <div class="stay-kicker">${J(n.tr(`reservations.meta.linkAccommodation`))}</div>
        <div class="stay-name">${J(a)}</div>
      </div></div>`;let c=n.tr(r?`reservations.meta.checkIn`:`reservations.meta.checkOut`),l=n.fmtTime(r?e.check_in:e.check_out),u=[r&&e.confirmation?`<span class="code-chip">${Q(`key`,9)}${J(e.confirmation)}</span>`:``].filter(Boolean);return`<div class="day-accommodation">${s}<div class="stay-main">
      <div class="stay-kicker">${J(c)}${l?` <span class="num">${J(l)}</span>`:``}</div>
      <div class="stay-name">${J(a)}</div>
      ${e.place_address?`<div class="stay-line">${J(e.place_address)}</div>`:``}
      ${e.notes?`<div class="stay-line">${J(e.notes)}</div>`:``}
      ${u.length?`<div class="stay-extra">${u.join(``)}</div>`:``}
    </div></div>`});return`<div class="day-accommodations${e.length===1?` single`:``}">${r.join(``)}</div>`}function En(e,t,n){let r=e.day_number??0,i=[t.stops>0?`<span class="meta-pill">${Q(`pin`,9)}${t.stops}</span>`:``,t.distance?`<span class="meta-pill">${Q(`route`,9)}${J(t.distance)}</span>`:``,t.cost?`<span class="day-cost">${Q(`price`,9)}${t.cost}</span>`:``].filter(Boolean);return`<div class="day-head">
    <span class="day-tag"><span class="day-tag-lbl">${J(n.tr(`pdf.day`))}</span><span class="day-tag-num">${r}</span></span>
    <div class="day-head-main">
      ${e.date?`<div class="day-date">${J(X(e.date,n.locale))}</div>`:``}
      <div class="day-title">${J(e.title||n.tr(`dayplan.dayN`,{n:r}))}</div>
    </div>
    ${i.length?`<div class="day-meta">${i.join(``)}</div>`:``}
  </div>`}function Dn(e){return e.length?`<div class="day-strip day-strip-${e.length}">${e.map(e=>`<figure class="day-strip-photo"><img src="${J(e.url)}" alt="" /><figcaption class="glass-label">${J(e.caption)}</figcaption></figure>`).join(``)}</div>`:``}var On=[[0,.35],[.22,0],[.36,0],[.92,.82]];function kn(){return`linear-gradient(180deg, ${On.map(([e,t])=>`rgba(10, 10, 14, ${t}) ${e*100}%`).join(`, `)})`}var An=240,jn=170,Mn=1600;function Nn(e){let t=e.flatMap(e=>e.lines.filter(e=>e.length>1).map(t=>({colour:e.colour,points:t}))),n=t.flatMap(e=>e.points);if(!t.length)return``;let r=1/0,i=-1/0,a=1/0,o=-1/0;for(let[e,t]of n)r=Math.min(r,e),i=Math.max(i,e),a=Math.min(a,t),o=Math.max(o,t);let s=Math.cos((r+i)/2*Math.PI/180),c=a*s,l=-i,u=(o-a)*s,d=i-r,f=Math.min(u>0?212/u:1/0,d>0?142/d:1/0);if(!Number.isFinite(f))return``;let p=(An-u*f)/2,m=(jn-d*f)/2,h=e=>(p+(e[1]*s-c)*f).toFixed(1),g=e=>(m+(-e[0]-l)*f).toFixed(1),_=Math.max(1,Math.ceil(n.length/Mn)),v=e=>e.filter((t,n)=>n%_===0||n===e.length-1).map((e,t)=>`${t?`L`:`M`}${h(e)} ${g(e)}`).join(``),y=t.map(e=>({colour:e.colour,d:v(e.points)})),b=t[0],x=t[t.length-1],S=b.points[0],C=x.points[x.points.length-1];return`<svg class="cover-route-svg" viewBox="0 0 ${An} ${jn}" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
    <g class="cover-route-glow" fill="none" stroke="currentColor" stroke-width="4.6" stroke-linecap="round" stroke-linejoin="round">${y.map(e=>`<path d="${e.d}"/>`).join(``)}</g>
    <g fill="none" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${y.map(e=>`<path d="${e.d}" stroke="${e.colour}"/>`).join(``)}</g>
    <circle class="cover-route-start" cx="${h(S)}" cy="${g(S)}" r="4.2" stroke="${b.colour}" stroke-width="2.2"/>
    <circle class="cover-route-end" cx="${h(C)}" cy="${g(C)}" r="4.2" fill="${x.colour}" stroke-width="1.6"/>
  </svg>`}function Pn({title:e,description:t,range:n,image:r,baked:i=!1,logo:a,stats:o,route:s,ribbon:c,ribbonEnds:l,tr:u}){let d=Nn(s),f=d?`<div class="cover-route"><div class="cover-route-lbl">${J(u(`pdf.mapTitle`))}</div>${d}</div>`:``,p=l?`<div class="cover-ribbon-ends"><span>${J(l[0])}</span><span>${J(l[1])}</span></div>`:``,m=c.length>1?`<div class="cover-ribbon">${c.map(e=>`<span style="background:${e}"></span>`).join(``)}</div>${p}`:``;return`<section class="cover${r?``:` cover-plain`}">
  <div class="cover-bg"${r?` style="background-image:url('${J(Jt(r))}')"`:``}></div>
  ${i?``:`<div class="cover-shade"></div>`}
  <div class="cover-top">
    ${a?`<img src="${J(a)}" alt="TREK" />`:`<span></span>`}
    <span class="eyebrow">${J(u(`pdf.travelPlan`))}</span>
  </div>
  <div class="cover-body">
    <div class="cover-main">
      <div class="cover-head">
        ${n?`<div class="cover-dates">${J(n)}</div>`:``}
        <h1 class="cover-title">${J(e)}</h1>
        ${t?`<p class="cover-desc">${J(t)}</p>`:``}
      </div>
      ${f}
    </div>
    ${m}
    <div class="cover-stats">${o.map(e=>`<div class="cover-stat"><div class="cover-stat-num">${J(e.value)}</div><div class="cover-stat-lbl">${J(e.label)}</div></div>`).join(``)}</div>
  </div>
</section>`}function Fn(e,t){if(!e.length)return``;let n=e.some(e=>e.cost);return`<div class="sec-block">
  <div class="sec-head"><span class="sec-title">${J(t(`pdf.atAGlance`))}</span></div>
  <table class="glance">
    <thead><tr>
      <th>${J(t(`pdf.day`))}</th>
      <th>${J(t(`common.date`))}</th>
      <th>${J(t(`pdf.plan`))}</th>
      <th>${J(t(`pdf.stay`))}</th>
      <th class="glance-stops">${Q(`pin`,9)}</th>
      ${n?`<th class="glance-end">${J(t(`pdf.costLabel`))}</th>`:``}
    </tr></thead>
    <tbody>${e.map(e=>`<tr style="--day:${e.colour}">
      <td><span class="glance-day">${e.number}</span></td>
      <td class="num glance-date">${J(e.date)}</td>
      <td class="glance-title">${J(e.title)}</td>
      <td>${J(e.stay)}</td>
      <td class="num glance-stops">${e.stops||``}</td>
      ${n?`<td class="num">${e.cost??``}</td>`:``}
    </tr>`).join(``)}</tbody>
  </table>
</div>`}function In(e,t){return e.length?`<div class="sec-block ledger-block">
  <div class="sec-head"><span class="sec-title">${J(t(`pdf.bookings`))}</span></div>
  <div class="ledger">${e.map(e=>`<div class="ledger-row" style="--kind:${e.tint}">
      <span class="ledger-icon">${e.icon}</span>
      <div><div class="ledger-title">${J(e.title)}</div>${e.sub?`<div class="ledger-sub">${e.sub}</div>`:``}</div>
      <div class="ledger-when">${J(e.when)}${e.code?`<div><span class="code-chip">${Q(`key`,9)}${J(e.code)}</span></div>`:``}</div>
    </div>`).join(``)}</div>
</div>`:``}var Ln=`/assets/geist-sans-latin-400-normal-gapTbOY8.woff2`,Rn=`/assets/geist-sans-latin-500-normal-uokXdC-Q.woff2`,zn=`/assets/geist-sans-latin-600-normal-DFOURf8L.woff2`;function Bn(){return`
  @font-face { font-family: 'Poppins'; font-style: normal; font-weight: 400; src: url('/fonts/Poppins-Regular.ttf') format('truetype'); }
  @font-face { font-family: 'Poppins'; font-style: italic; font-weight: 400; src: url('/fonts/Poppins-Italic.ttf') format('truetype'); }
  @font-face { font-family: 'Poppins'; font-style: normal; font-weight: 500; src: url('/fonts/Poppins-Medium.ttf') format('truetype'); }
  @font-face { font-family: 'Poppins'; font-style: normal; font-weight: 600; src: url('/fonts/Poppins-SemiBold.ttf') format('truetype'); }
  @font-face { font-family: 'Poppins'; font-style: normal; font-weight: 700; src: url('/fonts/Poppins-Bold.ttf') format('truetype'); }
  @font-face { font-family: 'Geist PDF'; font-weight: 400; src: url('${Ln}') format('woff2'); }
  @font-face { font-family: 'Geist PDF'; font-weight: 500; src: url('${Rn}') format('woff2'); }
  @font-face { font-family: 'Geist PDF'; font-weight: 600; src: url('${zn}') format('woff2'); }

  :root {
    --ink: #17171c;
    --ink-2: #3e3e47;
    --ink-3: #6a6a74;
    --ink-4: #9a9aa4;
    --hair: #e7e5e0;
    --paper: #ffffff;
    --wash: #f6f5f2;
    --wash-2: #eeede8;
    --night: #141418;
    --glass: rgba(255, 255, 255, 0.13);
    --glass-edge: rgba(255, 255, 255, 0.22);
    --glass-dark: rgba(14, 14, 18, 0.42);
    --glass-tile: rgba(18, 18, 24, 0.34);
    --glass-deep: rgba(12, 12, 16, 0.5);
    --on-night: rgba(255, 255, 255, 0.78);
    --on-night-2: rgba(255, 255, 255, 0.56);
    --gold: #b7791f;
    --day: var(--ink);
    --t: 1;
    --sans: 'Poppins', system-ui, -apple-system, 'Segoe UI', sans-serif;
    --num: 'Geist PDF', 'Poppins', system-ui, sans-serif;
    --gutter: 14mm;
  }
  body.pdf-large-text {
    --t: 1.3;
    --ink-2: #2b2b33;
    --ink-3: #4b4b55;
    --ink-4: #62626c;
  }

  @page { size: A4; margin: 12mm 0 14mm; }
  @page :first { margin: 0; }
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  html, body { background: var(--paper); }
  body {
    font-family: var(--sans); color: var(--ink);
    font-size: calc(9.5px * var(--t)); line-height: 1.5;
    -webkit-print-color-adjust: exact; print-color-adjust: exact;
  }
  img { display: block; }
  svg { flex-shrink: 0; }
  .num { font-family: var(--num); font-variant-numeric: tabular-nums; }
  .eyebrow {
    font-family: var(--num); font-size: calc(7.5px * var(--t)); font-weight: 600;
    letter-spacing: 0.14em; text-transform: uppercase; color: var(--ink-3);
  }
  .page-break { break-before: page; }


  /* ── Cover ───────────────────────────────────────────────── */
  .cover {
    position: relative; height: 297mm; overflow: hidden;
    background: var(--night); color: var(--paper); break-after: page;
  }
  .cover-bg { position: absolute; inset: 0; background-size: cover; background-position: center; }
  .cover-plain .cover-bg {
    background: radial-gradient(120% 80% at 85% 10%, var(--ink-2) 0%, var(--night) 60%);
  }
  .cover-shade {
    position: absolute; inset: 0;
    background: ${kn()};
  }
  .cover-top {
    position: absolute; inset-block-start: 14mm; inset-inline: var(--gutter);
    display: flex; align-items: center; justify-content: space-between;
  }
  .cover-top img { height: 22px; }
  .cover-top .eyebrow { color: var(--on-night); }
  .cover-body { position: absolute; inset-inline: var(--gutter); inset-block-end: 15mm; }
  .cover-main { display: flex; align-items: flex-end; gap: 8mm; }
  .cover-head { flex: 1; min-width: 0; }
  .cover-dates {
    display: inline-block; font-family: var(--num); font-size: 9px; font-weight: 600; letter-spacing: 0.16em;
    text-transform: uppercase; color: var(--paper); padding: 5px 11px; border-radius: 99px;
    background: var(--glass-tile); border: 1px solid var(--glass-edge);
  }
  .cover-title { font-size: 54px; font-weight: 700; line-height: 1; letter-spacing: -0.025em; margin: 5mm 0 3.5mm; }
  .cover-desc { max-width: 120mm; font-size: 12px; line-height: 1.6; color: var(--on-night); }
  .cover-route {
    flex: 0 0 66mm; padding: 9px 10px 6px; border-radius: 18px;
    background: var(--glass-deep); border: 1px solid var(--glass-edge);
  }
  .cover-route-lbl {
    font-family: var(--num); font-size: 7px; font-weight: 600; letter-spacing: 0.16em;
    text-transform: uppercase; color: var(--on-night-2);
  }
  .cover-route-svg { display: block; width: 100%; height: auto; }
  .cover-route-glow { color: var(--paper); }
  .cover-route-start { fill: var(--paper); }
  .cover-route-end { stroke: var(--paper); }
  .cover-ribbon { display: flex; gap: 2px; height: 5px; margin-block-start: 8mm; }
  .cover-ribbon span { flex: 1; border-radius: 3px; }
  .cover-ribbon-ends {
    display: flex; justify-content: space-between; margin-block-start: 5px;
    font-family: var(--num); font-size: 7.5px; font-weight: 600; letter-spacing: 0.12em;
    text-transform: uppercase; color: var(--on-night-2);
  }
  .cover-stats { display: flex; flex-wrap: wrap; gap: 8px; margin-block-start: 6mm; }
  .cover-stat {
    flex: 1 1 0; min-width: max-content;
    background: var(--glass-tile); border: 1px solid var(--glass-edge); border-radius: 16px;
    padding: 12px 14px 11px;
  }
  .cover-stat-num {
    font-family: var(--num); font-size: 19px; font-weight: 600; line-height: 1.1;
    white-space: nowrap; font-variant-numeric: tabular-nums;
  }
  .cover-stat-lbl {
    font-family: var(--num); font-size: 7.5px; font-weight: 500; letter-spacing: 0.14em;
    text-transform: uppercase; color: var(--on-night-2); margin-block-start: 5px;
  }

  /* The glass is a tinted fill, not a backdrop blur: print engines leave a blur out, and
     in the preview a blur over the full-page photo had to be redrawn on every scroll. */

  /* ── Overview: route map, the days at a glance, bookings and stays ─────── */
  .overview { padding: 2mm var(--gutter) 0; }
  .pdf-no-overview .overview { display: none; }
  .sec-head { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; margin-block-end: 4mm; }
  .sec-title { font-size: calc(17px * var(--t)); font-weight: 600; letter-spacing: -0.01em; }
  .sec-block { break-inside: avoid; margin-block-end: 9mm; }
  .trip-map { margin-block-end: 9mm; }
  .trip-map-head { display: flex; align-items: baseline; justify-content: space-between; gap: 16px; margin-block-end: 4mm; }
  .trip-map-title { font-size: calc(17px * var(--t)); font-weight: 600; letter-spacing: -0.01em; }
  .trip-map-total {
    font-family: var(--num); font-size: calc(9px * var(--t)); font-weight: 600; color: var(--ink-2);
    background: var(--wash); border-radius: 99px; padding: 4px 10px;
  }
  .trip-map-note { font-size: 9px; font-weight: 600; color: var(--gold); margin: -2mm 0 3mm; }
  .trip-map-svg { width: 100%; height: auto; border-radius: 16px; border: 1px solid var(--hair); display: block; overflow: hidden; }
  .trip-map-legend { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 5px 14px; margin-block-start: 4mm; }
  .trip-map-leg { display: flex; align-items: center; gap: 6px; min-width: 0; font-size: calc(8.5px * var(--t)); color: var(--ink-2); }
  .trip-map-leg-name { flex: 1; min-width: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .trip-map-dot { width: 8px; height: 8px; border-radius: 50%; }
  .trip-map-leg-dist { font-family: var(--num); color: var(--ink-4); white-space: nowrap; }
  .trip-map-credit { font-size: 7px; color: var(--ink-4); margin-block-start: 3mm; }

  .glance { width: 100%; border-collapse: collapse; font-size: calc(8.5px * var(--t)); }
  .glance th {
    font-family: var(--num); font-size: calc(7px * var(--t)); font-weight: 600; letter-spacing: 0.12em;
    text-transform: uppercase; color: var(--ink-4); text-align: start; padding: 0 6px 6px;
    border-block-end: 1px solid var(--hair);
  }
  .glance td { padding: 6px; border-block-end: 1px solid var(--wash-2); vertical-align: top; color: var(--ink-2); }
  .glance tr { break-inside: avoid; }
  .glance-day { display: inline-flex; align-items: center; justify-content: center; min-width: 22px; height: 18px; padding: 0 5px; border-radius: 6px; background: var(--day); color: var(--paper); font-family: var(--num); font-weight: 600; font-size: calc(8px * var(--t)); }
  .glance-title { color: var(--ink); font-weight: 500; }
  .glance .num, .glance-end { text-align: end; white-space: nowrap; }
  .glance .glance-stops { text-align: center; }
  .glance .glance-date { text-align: start; }
  .glance th.glance-stops svg { display: inline-block; vertical-align: -1px; }

  .ledger { display: grid; gap: 5px; }
  .ledger-row {
    display: grid; grid-template-columns: 26px 1fr auto; gap: 10px; align-items: center;
    padding: 7px 10px; border: 1px solid var(--hair); border-radius: 12px; break-inside: avoid;
  }
  .ledger-icon {
    width: 26px; height: 26px; border-radius: 8px; display: flex; align-items: center; justify-content: center;
    background: color-mix(in srgb, var(--kind) 14%, var(--paper)); color: var(--kind);
  }
  .ledger-title { font-weight: 600; font-size: calc(9.5px * var(--t)); }
  .ledger-sub { font-size: calc(8px * var(--t)); color: var(--ink-3); }
  .ledger-when { font-family: var(--num); font-size: calc(8px * var(--t)); color: var(--ink-3); text-align: end; white-space: nowrap; }

  /* ── Day ─────────────────────────────────────────────────── */
  /* A real <table>, so the browser repeats the <thead> day header on every page an
     overflowing day spills onto (#1471); CSS table-header-group on a <div> is not
     repeated by Chromium's print engine. */
  .day-section { width: 100%; border-collapse: collapse; table-layout: fixed; }
  .day-break { break-before: page; }
  /* The first day always opens a page of its own, after the cover or the overview. */
  .day-first { break-before: page; }
  .pdf-flow .day-break { break-before: auto; }
  .pdf-flow .day-section + .day-section { margin-block-start: 8mm; }
  /* Hold a flowing day together where it fits, so a header is never stranded at the
     foot of a sheet with its content on the next one (#1471). */
  .pdf-flow .day-section { break-inside: avoid; page-break-inside: avoid; }
  /* The gap under the header sits inside the repeated cell: a block-start padding on the
     body is only painted on its first fragment (#1531). */
  .day-header > tr > td { padding: 0 var(--gutter) 5mm; }
  .day-head {
    display: flex; align-items: center; gap: 12px; padding-block: 3mm 3.5mm;
    border-block-end: 1px solid var(--hair); position: relative;
  }
  .day-head::after {
    content: ''; position: absolute; inset-inline-start: 0; inset-block-end: -1px;
    width: 26mm; height: 2px; border-radius: 2px; background: var(--day);
  }
  .day-tag {
    width: 42px; height: 42px; border-radius: 13px; background: var(--day); color: var(--paper);
    display: flex; flex-direction: column; align-items: center; justify-content: center; flex-shrink: 0;
  }
  .day-tag-lbl { font-family: var(--num); font-size: 6.5px; font-weight: 600; letter-spacing: 0.14em; opacity: 0.85; }
  .day-tag-num { font-family: var(--num); font-size: 17px; font-weight: 600; line-height: 1; }
  .day-head-main { flex: 1; min-width: 0; }
  .day-date { font-family: var(--num); font-size: calc(8px * var(--t)); font-weight: 600; letter-spacing: 0.1em; text-transform: uppercase; color: var(--ink-3); }
  .day-title { font-size: calc(17px * var(--t)); font-weight: 600; line-height: 1.25; letter-spacing: -0.01em; }
  .day-meta { display: flex; flex-wrap: wrap; justify-content: flex-end; gap: 5px; max-width: 70mm; }
  .meta-pill, .day-cost {
    display: inline-flex; align-items: center; gap: 4px; white-space: nowrap;
    font-family: var(--num); font-size: calc(8px * var(--t)); font-weight: 600; color: var(--ink-2);
    background: var(--wash); border-radius: 99px; padding: 4px 9px;
  }
  .meta-pill svg, .day-cost svg { color: var(--ink-4); }
  .day-body { padding: 0 var(--gutter) 4mm; }
  .day-intro {
    margin-block-end: 4mm; padding: 9px 12px; border-radius: 12px; background: var(--wash);
    font-size: calc(9px * var(--t)); color: var(--ink-2); white-space: pre-line;
  }

  /* ── Photo strip ─────────────────────────────────────────── */
  .day-strip { display: grid; gap: 4px; height: 48mm; margin-block-end: 5mm; border-radius: 16px; overflow: hidden; }
  .day-strip-1 { grid-template-columns: 1fr; }
  .day-strip-2 { grid-template-columns: 3fr 2fr; }
  .day-strip-3 { grid-template-columns: 2fr 1fr 1fr; }
  .day-strip-photo { position: relative; min-width: 0; overflow: hidden; background: var(--wash-2); }
  .day-strip-photo img { width: 100%; height: 100%; object-fit: cover; }
  .glass-label {
    position: absolute; inset-inline-start: 8px; inset-block-end: 8px; max-width: calc(100% - 16px);
    padding: 4px 10px; border-radius: 99px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
    font-size: calc(8px * var(--t)); font-weight: 500; color: var(--paper);
    background: var(--glass-dark); border: 1px solid var(--glass-edge);
  }
  .pdf-no-photos .day-strip { display: none; }

  /* ── Stays ───────────────────────────────────────────────── */
  .day-accommodations { display: grid; grid-template-columns: repeat(auto-fit, minmax(80mm, 1fr)); gap: 6px; margin-block-end: 5mm; }
  .day-accommodation {
    display: flex; gap: 10px; align-items: center; padding: 8px 10px;
    border: 1px solid var(--hair); border-radius: 14px; break-inside: avoid;
  }
  .day-accommodation.stay-quiet { padding: 6px 10px; background: var(--wash); border-color: transparent; }
  .stay-media {
    width: 40px; height: 40px; border-radius: 11px; overflow: hidden; flex-shrink: 0;
    display: flex; align-items: center; justify-content: center;
    background: color-mix(in srgb, var(--day) 12%, var(--paper)); color: var(--day);
  }
  .stay-quiet .stay-media { width: 26px; height: 26px; border-radius: 8px; }
  .stay-media img { width: 100%; height: 100%; object-fit: cover; }
  .pdf-no-photos .stay-media img { display: none; }
  .stay-main { flex: 1; min-width: 0; }
  .stay-kicker { font-family: var(--num); font-size: calc(7.5px * var(--t)); font-weight: 600; letter-spacing: 0.12em; text-transform: uppercase; color: var(--day); }
  .stay-name { font-size: calc(10.5px * var(--t)); font-weight: 600; line-height: 1.35; }
  .stay-quiet .stay-name { font-size: calc(9px * var(--t)); font-weight: 500; }
  .stay-line { font-size: calc(8.5px * var(--t)); color: var(--ink-3); }
  .stay-extra { display: flex; flex-wrap: wrap; gap: 4px; margin-block-start: 4px; }

  /* ── Timeline ────────────────────────────────────────────── */
  .timeline { list-style: none; }
  .tl-item { display: grid; grid-template-columns: 13mm 22px minmax(0, 1fr); column-gap: 8px; break-inside: avoid; }
  .tl-time { text-align: end; padding-block-start: 11px; font-family: var(--num); font-variant-numeric: tabular-nums; }
  .tl-start { display: block; font-size: calc(9.5px * var(--t)); font-weight: 600; color: var(--ink); }
  .tl-end { display: block; font-size: calc(8px * var(--t)); color: var(--ink-4); }
  .tl-rail { position: relative; display: flex; justify-content: center; }
  .tl-rail::before {
    content: ''; position: absolute; inset-block: 0; inset-inline-start: calc(50% - 0.75px); width: 1.5px;
    background: color-mix(in srgb, var(--day) 26%, var(--paper));
  }
  .tl-item:first-child .tl-rail::before { inset-block-start: 14px; }
  .tl-item:last-child .tl-rail::before { inset-block-end: auto; height: 14px; }
  .tl-item:only-child .tl-rail::before { display: none; }
  .tl-marker {
    position: relative; margin-block-start: 8px; width: 22px; height: 22px; border-radius: 50%;
    display: flex; align-items: center; justify-content: center;
    background: var(--paper); border: 1.5px solid var(--day); color: var(--day);
    font-family: var(--num); font-size: calc(8.5px * var(--t)); font-weight: 600;
  }
  .tl-place .tl-marker { background: var(--day); color: var(--paper); }
  .tl-booking .tl-marker { border-color: var(--kind); color: var(--kind); }
  .tl-note .tl-marker { width: 10px; height: 10px; margin-block-start: 13px; background: var(--wash-2); border-color: var(--wash-2); }
  .tl-body { padding-block: 3px 7px; min-width: 0; }
  .empty-day { padding: 10mm 0; text-align: center; color: var(--ink-4); font-size: calc(9px * var(--t)); }

  /* ── Place ───────────────────────────────────────────────── */
  .place-card {
    display: flex; gap: 11px; padding: 10px; border: 1px solid var(--hair); border-radius: 14px;
    background: var(--paper); break-inside: avoid;
  }
  .place-thumb, .place-thumb-fallback { width: 74px; height: 74px; border-radius: 11px; flex-shrink: 0; }
  .place-thumb { object-fit: cover; }
  .place-thumb-fallback {
    display: flex; align-items: center; justify-content: center;
    background: color-mix(in srgb, var(--cat) 14%, var(--paper)); color: var(--cat);
  }
  .pdf-no-photos .place-thumb, .pdf-no-photos .place-thumb-fallback { display: none; }
  .place-info { flex: 1; min-width: 0; }
  .place-name-row { display: flex; align-items: flex-start; gap: 8px; }
  .place-name { flex: 1; font-size: calc(12px * var(--t)); font-weight: 600; line-height: 1.3; letter-spacing: -0.005em; }
  .cat-badge {
    display: inline-flex; align-items: center; gap: 4px; white-space: nowrap; flex-shrink: 0;
    font-family: var(--num); font-size: calc(7.5px * var(--t)); font-weight: 600;
    border-radius: 99px; padding: 3px 8px;
    background: color-mix(in srgb, var(--cat) 13%, var(--paper));
    color: color-mix(in srgb, var(--cat) 78%, var(--ink));
  }
  .facts { display: flex; flex-wrap: wrap; gap: 4px; margin-block-start: 5px; }
  .chip {
    display: inline-flex; align-items: center; gap: 4px; white-space: nowrap;
    font-family: var(--num); font-size: calc(8px * var(--t)); font-weight: 500; color: var(--ink-2);
    background: var(--wash); border-radius: 99px; padding: 2px 8px;
  }
  .chip svg { color: var(--ink-4); }
  .chip-rating { color: var(--gold); }
  .chip-rating svg { color: var(--gold); fill: var(--gold); }
  .chip-tag { background: color-mix(in srgb, var(--tag) 12%, var(--paper)); color: color-mix(in srgb, var(--tag) 75%, var(--ink)); }
  .chip-tag::before { content: ''; width: 6px; height: 6px; border-radius: 50%; background: var(--tag); }
  .code-chip {
    display: inline-flex; align-items: center; gap: 4px; white-space: nowrap;
    font-family: var(--num); font-size: calc(8px * var(--t)); font-weight: 600; letter-spacing: 0.04em;
    color: var(--ink); background: var(--wash-2); border-radius: 6px; padding: 2px 7px;
  }
  .code-chip svg { color: var(--ink-3); }
  .info-row { display: flex; align-items: flex-start; gap: 5px; margin-block-start: 4px; }
  .info-row svg { color: var(--ink-4); margin-block-start: 1px; }
  .info-text { font-size: calc(8.5px * var(--t)); color: var(--ink-2); line-height: 1.5; min-width: 0; }
  .info-text.muted { color: var(--ink-3); }
  .info-spacer { display: none; }
  .coords { font-family: var(--num); color: var(--ink-4); font-size: calc(8px * var(--t)); }
  .pdf-no-coords .coords { display: none; }
  .place-text { margin-block-start: 5px; font-size: calc(9px * var(--t)); color: var(--ink-2); line-height: 1.55; }
  .place-text .info-row { margin: 0; }
  .place-text .info-text { font-size: inherit; color: inherit; }
  .place-note {
    margin-block-start: 6px; padding: 6px 9px; border-radius: 9px; background: var(--wash);
    font-size: calc(8.5px * var(--t)); color: var(--ink-2);
  }
  .place-note .info-row { margin: 0; }
  .place-note .info-text { color: inherit; }
  .details { display: flex; flex-wrap: wrap; gap: 3px 12px; margin-block-start: 6px; }
  .detail { display: inline-flex; align-items: center; gap: 4px; font-size: calc(8px * var(--t)); color: var(--ink-3); }
  .detail svg { color: var(--ink-4); }
  .pdf-no-details .details { display: none; }
  ${Nt}

  /* ── Bookings and notes ──────────────────────────────────── */
  .note-card {
    display: flex; gap: 10px; align-items: flex-start; padding: 9px 11px; border-radius: 14px;
    break-inside: avoid; background: var(--wash);
  }
  .booking-card {
    background: color-mix(in srgb, var(--kind) 6%, var(--paper));
    border: 1px solid color-mix(in srgb, var(--kind) 20%, var(--paper));
  }
  .note-icon {
    width: 26px; height: 26px; border-radius: 8px; flex-shrink: 0;
    display: flex; align-items: center; justify-content: center; color: var(--ink-3); background: var(--paper);
  }
  .booking-card .note-icon { background: var(--kind); color: var(--paper); }
  .note-tinted { border-inline-start: 3px solid var(--note); }
  .note-tinted .note-icon { color: var(--note); }
  .note-body { flex: 1; min-width: 0; }
  .note-kicker { font-family: var(--num); font-size: calc(7.5px * var(--t)); font-weight: 600; letter-spacing: 0.12em; text-transform: uppercase; color: var(--kind, var(--ink-3)); }
  .note-text { font-size: calc(9.5px * var(--t)); color: var(--ink); line-height: 1.5; }
  .booking-card .note-text { font-size: calc(11px * var(--t)); font-weight: 600; line-height: 1.35; }
  .note-time { font-size: calc(8.5px * var(--t)); color: var(--ink-3); margin-block-start: 2px; white-space: pre-line; }
  .note-line { display: flex; flex-wrap: wrap; align-items: center; gap: 4px; margin-block-start: 4px; }
  .note-line .route { font-family: var(--num); font-size: calc(9px * var(--t)); font-weight: 600; color: var(--ink); margin-inline-end: 2px; }
  .booking-card .chip { background: var(--paper); }
  .note-extra { display: flex; flex-wrap: wrap; gap: 4px; margin-block-start: 5px; }
  .transport-note { font-style: italic; white-space: pre-line; }
  .pdf-no-transport-notes .transport-note { display: none; }

  /* ── Plugin sections ─────────────────────────────────────── */
  .plugin-sections { padding: 2mm var(--gutter) 4mm; }
  .plugin-section { margin-block-end: 6mm; break-inside: avoid; }
  .plugin-section-title { font-size: calc(13px * var(--t)); font-weight: 600; margin-block-end: 2mm; padding-block-end: 2mm; border-block-end: 1px solid var(--hair); }
  .plugin-section-text { font-size: calc(9.5px * var(--t)); color: var(--ink-2); line-height: 1.55; margin-block-end: 5px; }
  .plugin-section-table { width: 100%; border-collapse: collapse; margin-block-start: 6px; }
  .plugin-section-table th { font-family: var(--num); font-size: calc(7.5px * var(--t)); font-weight: 600; color: var(--ink-4); text-transform: uppercase; letter-spacing: 0.1em; text-align: start; padding: 4px 8px; border-block-end: 1px solid var(--hair); }
  .plugin-section-table td { font-size: calc(9px * var(--t)); color: var(--ink-2); padding: 4px 8px; border-block-end: 1px solid var(--wash-2); }

  .doc-end { display: flex; align-items: center; justify-content: center; gap: 6px; padding: 8mm 0 4mm; color: var(--ink-4); font-size: 7.5px; letter-spacing: 0.06em; }
  .doc-end img { height: 10px; opacity: 0.55; }
`}var Vn=e=>Y(ae(e).line,`#17171c`);function Hn(e,t){return Xt(e.image_url)||Xt(t[e.id])}async function Un(e,t){let n={},r=new Map((t||[]).map(e=>[e.id,e.osm_id])),i=Object.values(e).flatMap(e=>e.map(e=>e.place)).filter(Boolean),o=[...new Map(i.map(e=>[e.id,e])).values()].map(e=>({p:e,osm_id:r.get(e.id)})).filter(({p:e,osm_id:t})=>!e.image_url&&(e.google_place_id||t||e.lat!=null&&e.lng!=null));return await Promise.allSettled(o.map(async({p:e,osm_id:t})=>{let r=e.google_place_id||t||`coords:${e.lat}:${e.lng}`;try{let t=await a.placePhoto(r,e.lat,e.lng,e.name);t.photoUrl&&(n[e.id]=t.photoUrl)}catch{}})),n}function Wn(e,t,n){return n.filter(n=>o(e,n.start_day_id,n.end_day_id,t)).sort((e,n)=>{let r=t.find(t=>t.id===e.start_day_id),i=t.find(e=>e.id===n.start_day_id);return(r?c(r,t):0)-(i?c(i,t):0)})}async function Gn({trip:e,days:t,places:n,assignments:i={},categories:a,dayNotes:o,reservations:s=[],t:u,locale:g,timeFormat:y,distanceUnit:C,showServiceStops:ie=!0,budgetItems:ae,costsEnabled:ce,toursEnabled:le,onlyUserId:ue,route:de,signal:w}){let{assignments:fe,reservations:T}=ue==null?{assignments:i,reservations:s}:_(i,s,ue),E=v(fe,ie),me={breaksPerDay:G(qe),showTransportNotes:G(Je),largeText:G(Ye,!1),photos:G(Xe),overview:G(Ze),coordinates:G(Qe),details:G($e)},he={transportNote:!1},D=g||void 0,O=u||(e=>e),k=Mt(),ge=(y||ee.getState().settings.time_format||`24h`)===`12h`,_e=e=>x(e,ge),A=[...t||[]].sort((e,t)=>(e.day_number??0)-(t.day_number??0)),ve=Zt(A,D),j=Xt(e?.cover_image),ye=await l.list(e.id),M=Array.isArray(ye?.accommodations)?ye.accommodations:[],be=await r.pdfSections(e.id).then(e=>e.sections||[]).catch(()=>[]),N=(C||ee.getState().settings.distance_unit)===`imperial`?`imperial`:`metric`,xe=le??ne(e.id,`tours`),Se=xe&&Object.values(E).some(e=>re(e||[],!0,n).some(e=>e.kind===`tour`&&!e.valid)),{route:P,mapSvg:F}=await Dt({days:A,assignments:E,storedAssignments:i,reservations:T,accommodations:M,optimizeFromAccommodation:ee.getState().settings.optimize_from_accommodation,toursEnabled:xe,places:n},{tripId:e.id,unit:N,options:de}),I=P?.unroutedLegs??0,L=P&&P.totalDistance>0?oe(P.totalDistance,I,N,O):null,Ce=new Map((P?.days||[]).map(e=>[e.dayNumber,e])),we=F&&P?`
<div class="trip-map">
  <div class="trip-map-head">
    <span class="trip-map-title">${J(O(`pdf.mapTitle`))}</span>
    ${L?`<span class="trip-map-total">${J(O(`pdf.distanceLabel`))}: ${J(L)}</span>`:``}
  </div>
  ${I?`<div class="trip-map-note">${J(O(`map.overview.unrouted`,{count:I}))}</div>`:``}
  ${F}
  <div class="trip-map-legend">
    ${P.days.filter(e=>e.lines.length).map(e=>`<span class="trip-map-leg">
      <span class="trip-map-dot" style="background:${Y(e.color.line,`#0a84ff`)}"></span>
      <span class="trip-map-leg-name">${J(e.title||O(`dayplan.dayN`,{n:e.dayNumber}))}</span>
      <span class="trip-map-leg-dist">${J(oe(e.distance,e.unroutedLegs??0,N,O))}</span>
    </span>`).join(``)}
  </div>
  <div class="trip-map-credit">${J(O(`pdf.mapCredit`))}</div>
</div>`:``,R=await Un(E,n),Te=await zt(Object.values(E).flatMap(e=>e.flatMap(e=>{let t=e.place&&Hn(e.place,R);return t?[t]:[]})),w).catch(()=>new Map),Ee=new Set(Object.values(E).flatMap(e=>e.map(e=>e.place?.id)).filter(Boolean)).size,z=(e?.currency||`EUR`).toUpperCase(),De=ce??ne(e.id,`budget`),Oe=se({days:A,assignments:De?fe:E,reservations:T,budgetItems:ae??te.getState().budgetItems,costsEnabled:De,tripCurrency:z}),ke=Oe.total,Ae=ke.some(e=>e.amount!==0&&e.currency.toUpperCase()!==z)?await pe(z):null,je=b(ke,z,D||`en`,Ae),Me=e=>b(Oe.byDay.get(e)||[],z,D||`en`,Ae),B={tr:O,fmtTime:_e,locale:D,tripCurrency:z,categories:a,placesById:new Map((n||[]).map(e=>[e.id,e])),photoOf:e=>{let t=Hn(e,R);return t?Te.get(t)??t:null},markdown:e=>k.row(e),markdownHtml:e=>k.html(e)},Ne=e=>{let t=(E[String(e.id)]||[]).slice().sort((e,t)=>(e.order_index??0)-(t.order_index??0)),n=(o||[]).filter(t=>t.day_id===e.id).slice().sort((e,t)=>(e.sort_order??0)-(t.sort_order??0)),r=f({reservations:T||[],dayId:e.id,dayAssignmentIds:t.map(e=>e.id),days:A});return{assigned:t,merged:d({dayAssignments:t,dayNotes:n,dayTransports:r,dayId:e.id}).filter(t=>{if(t.type!==`transport`)return!0;let n=t.data;return n.type===`car`&&h(n,e.id)===`middle`?!1:!p(n,e.id)})}},V=new Map(A.map(e=>[e.id,Ne(e)])),Pe=new Map(A.map(e=>{let t=new Set,n=(V.get(e.id)?.assigned||[]).flatMap(e=>{let n=e.place&&Hn(e.place,R);return!n||t.has(n)?[]:(t.add(n),[{url:n,caption:e.place.name}])});return[e.id,n.slice(0,3)]})),Fe=j?await Kt(j,On,w):null,H=await zt([...Pe.values()].flat().map(e=>e.url),w,480).catch(()=>new Map),Ie=A.map((e,n)=>{let{assigned:r,merged:i}=V.get(e.id)||{assigned:[],merged:[]},a=0,o=i.length===0?`<div class="empty-day">${J(O(`dayplan.emptyDay`))}</div>`:`<ol class="timeline">${i.map(t=>{if(t.type===`transport`)return yn(t.data,e,B,he);if(t.type===`note`)return bn(t.data,B);let n=t.data;return n.place?(a++,wn(n,a,e,B)):``}).join(``)}</ol>`,s=Ce.get(e.day_number??-1),c=En(e,{stops:r.filter(e=>e.place).length,distance:s&&s.distance>0?oe(s.distance,s.unroutedLegs??0,N,O):null,cost:Me(e.id)||null},B),l=Dn((Pe.get(e.id)||[]).map(e=>({...e,url:H.get(e.url)??e.url}))),u=e.notes&&e.notes.trim()?`<div class="day-intro md">${k.html(e.notes.trim())}</div>`:``,d=Tn(Wn(e,t,M),e,B);return`
      <table class="day-section${n>0?` day-break`:` day-first`}" style="--day:${Vn(e)}">
        <thead class="day-header"><tr><td>${c}</td></tr></thead>
        <tbody class="day-body-group"><tr><td>
          <div class="day-body">${l}${u}${d}${o}</div>
        </td></tr></tbody>
      </table>`}).join(``),U=new Map(A.map(e=>[e.id,e])),Le=A.map(e=>{let n=V.get(e.id)?.assigned||[],r=Wn(e,t,M).filter(t=>t.end_day_id!==e.id);return{number:e.day_number??0,colour:Vn(e),date:e.date?X(e.date,D):``,title:e.title||O(`dayplan.dayN`,{n:e.day_number??0}),stops:n.filter(e=>e.place).length,stay:r.map(e=>e.place_name||e.reservation_title||``).filter(Boolean).join(`, `),cost:Me(e.id)||null}}),W=e=>{let t=e==null?void 0:U.get(e);return t?c(t,A):2**53-1},Re=[...M.map(e=>{let t=U.get(e.start_day_id),n=U.get(e.end_day_id);return{order:W(e.start_day_id),minute:``,icon:Q(`bed`,13),tint:`#17171c`,title:e.place_name||e.reservation_title||``,sub:J(e.place_address||``),when:[t?.date?X(t.date,D):``,n?.date?X(n.date,D):``].filter(Boolean).join(` – `),code:e.confirmation||null}}),...(T||[]).filter(e=>e.type!==`hotel`&&e.day_id!=null&&U.has(e.day_id)).map(e=>{let t=U.get(e.day_id??-1),n=S(t?m(e,t.id):null).time,r=_e(n);return{order:W(e.day_id),minute:n||``,icon:an(e.type,13),tint:Y(sn(e.type),`#6b6b75`),title:e.title||``,sub:vn(e,O),when:[t?.date?X(t.date,D):``,r].filter(Boolean).join(`  `),code:e.confirmation_number||null}})].sort((e,t)=>e.order-t.order||e.minute.localeCompare(t.minute)),ze=`<section class="overview">
    ${Se?`<p role="status" class="trip-map-note">${J(O(`tours.dayRoute.endpointUnknown`))}</p>`:``}
    ${we}
    ${Fn(Le,O)}
    ${In(Re,O)}
  </section>`,Be=be.length===0?``:`
    <div class="plugin-sections page-break">
      ${be.map(e=>`
      <div class="plugin-section">
        <div class="plugin-section-title">${J(e.title)}</div>
        ${(e.paragraphs||[]).map(e=>`<p class="plugin-section-text">${J(e)}</p>`).join(``)}
        ${e.table?`
        <table class="plugin-section-table">
          <thead><tr>${e.table.headers.map(e=>`<th>${J(e)}</th>`).join(``)}</tr></thead>
          <tbody>${e.table.rows.map(e=>`<tr>${e.map(e=>`<td>${J(e)}</td>`).join(``)}</tr>`).join(``)}</tbody>
        </table>`:``}
      </div>`).join(``)}
    </div>`,Ve=[{value:String(A.length),label:O(`dashboard.days`,{count:A.length})},{value:String(n?.length||0),label:O(`dashboard.places`,{count:n?.length||0})},{value:String(Ee),label:O(`pdf.planned`)},...L?[{value:L,label:O(`pdf.distanceLabel`)}]:[],...je?[{value:je,label:O(`pdf.costLabel`)}]:[]],He=`<!DOCTYPE html>
<html lang="${(D||`en`).split(`-`)[0]}">
<head>
<meta charset="UTF-8">
<base href="${window.location.origin}/">
<title>${J(e?.title||O(`pdf.travelPlan`))}</title>
<style>${Bn()}</style>
</head>
<body${Kn(me)}>
<main class="doc">
${Pn({title:e?.title||`My Trip`,description:e?.description||null,range:ve,image:Fe??j,baked:Fe!=null,logo:Yt(`/logo-light.svg`),stats:Ve,route:(P?.days||[]).filter(e=>e.lines.length).map(e=>({colour:Y(e.color.line,`#ffffff`),lines:e.lines})),ribbon:A.map(Vn),ribbonEnds:A.length>1&&A[0].date&&A[A.length-1].date?[X(A[0].date,D),X(A[A.length-1].date,D)]:null,tr:O})}
${ze}
${Ie}
${Be}
<div class="doc-end"><span>made with</span><img src="${Yt(`/logo-dark.svg`)}" alt="TREK" /></div>
</main>
</body></html>`;k.dispose(),w?.aborted||ot({html:He,title:e?.title||O(`pdf.travelPlan`),tripId:e?.id,tr:O,...me,hasTransportNotes:he.transportNote})}function Kn(e){let t=[!e.breaksPerDay&&`pdf-flow`,!e.showTransportNotes&&`pdf-no-transport-notes`,e.largeText&&`pdf-large-text`,!e.photos&&`pdf-no-photos`,!e.overview&&`pdf-no-overview`,!e.coordinates&&`pdf-no-coords`,!e.details&&`pdf-no-details`].filter(Boolean);return t.length?` class="${t.join(` `)}"`:``}export{Gn as downloadTripPDF};