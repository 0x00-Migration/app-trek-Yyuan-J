import{Ra as e}from"./client-D4S7uKu8.js";import{c as t,l as n,o as r,s as i}from"./gcj02Crs-wN7rr8Et.js";var a=`data-shot`,o=3;function s(e){if(!e)return``;try{let t=new Date(e.includes(`T`)?e:e+`T00:00:00`);return Number.isNaN(t.getTime())?e:new Intl.DateTimeFormat(void 0,{month:`short`,day:`numeric`}).format(t)}catch{return e}}function c({title:t,place:n,date:r,photoUrls:i=[]}){let s=i.slice(0,o),c=s.length?`<div class="trek-journey-popup-shots${s.length===1?` is-single`:``}" style="grid-template-columns:repeat(${s.length},1fr)">${s.map((t,n)=>`<span class="trek-journey-popup-shot" ${a}="${n}" style="background-image:url('${e(t)}')"></span>`).join(``)}</div>`:``,d=[];return n&&d.push(`<span class="trek-journey-popup-chip trek-journey-popup-place">${l}<span>${e(n)}</span></span>`),r&&d.push(`<span class="trek-journey-popup-chip trek-journey-popup-date">${u}<span>${e(r)}</span></span>`),`${c}
      <div class="trek-journey-popup-title">${e(t)}</div>
      ${d.length?`<div class="trek-journey-popup-sub">${d.join(``)}</div>`:``}`}var l=`<svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>`,u=`<svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>`;function d(){if(document.getElementById(`trek-journey-popup-style`))return;let e=document.createElement(`style`);e.id=`trek-journey-popup-style`,e.textContent=`
    .mapboxgl-popup.trek-journey-popup,
    .maplibregl-popup.trek-journey-popup { pointer-events: none; animation: trek-journey-popup-in 180ms ease-out; }
    /* The card sits over the map and takes the pointer only where the host gave it
       an action: the whole card where it opens its entry (the phone, where a tap on
       a pin is what brings it up), the photo strip where it opens the pictures.
       Anywhere else it stays a label the map's drags pass through. */
    .mapboxgl-popup.trek-journey-popup.is-openable .mapboxgl-popup-content,
    .maplibregl-popup.trek-journey-popup.is-openable .maplibregl-popup-content { pointer-events: auto; cursor: pointer; }
    .trek-journey-popup.is-interactive .trek-journey-popup-shots { pointer-events: auto; cursor: zoom-in; }
    .trek-journey-popup.is-interactive .trek-journey-popup-shot:hover { filter: brightness(1.06); }
    /* The shared map-tooltip style turns the pointer off on every Leaflet tooltip. */
    .leaflet-tooltip.map-tooltip.trek-journey-tooltip.is-openable { pointer-events: auto; cursor: pointer; }
    /* The press shows on what the card holds: Leaflet positions the tooltip with its
       own transform and sets its opacity inline, so the shell itself is off limits. */
    .mapboxgl-popup.trek-journey-popup.is-openable .mapboxgl-popup-content > *,
    .maplibregl-popup.trek-journey-popup.is-openable .maplibregl-popup-content > *,
    .leaflet-tooltip.trek-journey-tooltip.is-openable > * { transition: opacity 120ms ease-out; }
    .mapboxgl-popup.trek-journey-popup.is-openable .mapboxgl-popup-content:active > *,
    .maplibregl-popup.trek-journey-popup.is-openable .maplibregl-popup-content:active > *,
    .leaflet-tooltip.trek-journey-tooltip.is-openable:active > * { opacity: 0.6; }
    .mapboxgl-popup.trek-journey-popup .mapboxgl-popup-content,
    .maplibregl-popup.trek-journey-popup .maplibregl-popup-content,
    .leaflet-tooltip.trek-journey-tooltip {
      padding: 9px 14px 10px;
      border-radius: 14px;
      background: rgba(255, 255, 255, 0.94);
      backdrop-filter: blur(16px) saturate(180%);
      -webkit-backdrop-filter: blur(16px) saturate(180%);
      border: 1px solid rgba(0, 0, 0, 0.06);
      box-shadow: 0 10px 32px rgba(0, 0, 0, 0.18), 0 2px 6px rgba(0, 0, 0, 0.06);
      font-family: var(--font-system);
      min-width: 160px;
      max-width: 280px;
      white-space: normal;
    }
    /* Leaflet paints its own tip and font on the tooltip; the card supplies both. */
    .leaflet-tooltip.trek-journey-tooltip { color: #18181B; font-weight: 400; }
    .leaflet-tooltip.trek-journey-tooltip::before { display: none; }
    .mapboxgl-popup.trek-journey-popup.trek-dark .mapboxgl-popup-content,
    .maplibregl-popup.trek-journey-popup.trek-dark .maplibregl-popup-content,
    .dark .leaflet-tooltip.trek-journey-tooltip {
      background: rgba(24, 24, 27, 0.88);
      border-color: rgba(255, 255, 255, 0.08);
      color: #FAFAFA;
    }
    .mapboxgl-popup.trek-journey-popup .mapboxgl-popup-tip,
    .maplibregl-popup.trek-journey-popup .maplibregl-popup-tip {
      border-top-color: rgba(255, 255, 255, 0.94);
      border-bottom-color: rgba(255, 255, 255, 0.94);
    }
    .mapboxgl-popup.trek-journey-popup.trek-dark .mapboxgl-popup-tip,
    .maplibregl-popup.trek-journey-popup.trek-dark .mapboxgl-popup-tip {
      border-top-color: rgba(24, 24, 27, 0.88);
      border-bottom-color: rgba(24, 24, 27, 0.88);
    }
    .mapboxgl-popup.trek-journey-popup .mapboxgl-popup-close-button,
    .maplibregl-popup.trek-journey-popup .maplibregl-popup-close-button { display: none; }
    /* A glimpse of the entry's own pictures, above its name. Backgrounds rather
       than <img>: no layout shift while they load, and no broken-image glyph if
       one 404s — the strip just stays the placeholder grey.

       Out to the card's edges via negative margins, and the rounding lives on the
       strip rather than on each tile: the two corners that meet the card's top are
       round, the edges where two pictures touch stay square. */
    .trek-journey-popup-shots {
      display: grid;
      gap: 2px;
      margin: -9px -14px 9px;
      border-radius: 13px 13px 0 0;
      overflow: hidden;
    }
    .trek-journey-popup-shot {
      display: block;
      height: 62px;
      background-color: rgba(0, 0, 0, 0.06);
      background-size: cover;
      background-position: center;
    }
    .trek-journey-popup-shots.is-single .trek-journey-popup-shot { height: 96px; }
    .mapboxgl-popup.trek-journey-popup.trek-dark .trek-journey-popup-shot,
    .maplibregl-popup.trek-journey-popup.trek-dark .trek-journey-popup-shot,
    .dark .leaflet-tooltip.trek-journey-tooltip .trek-journey-popup-shot {
      background-color: rgba(255, 255, 255, 0.08);
    }
    .trek-journey-popup-title {
      font-size: 13.5px;
      font-weight: 600;
      letter-spacing: -0.01em;
      color: #18181B;
      line-height: 1.3;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .mapboxgl-popup.trek-journey-popup.trek-dark .trek-journey-popup-title,
    .maplibregl-popup.trek-journey-popup.trek-dark .trek-journey-popup-title,
    .dark .leaflet-tooltip.trek-journey-tooltip .trek-journey-popup-title { color: #FAFAFA; }
    /* Place and date as their own chips rather than one grey line divided by a
       middle dot: two different kinds of fact should not read as one sentence. */
    .trek-journey-popup-sub {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 5px;
      margin-top: 6px;
      line-height: 1;
    }
    .trek-journey-popup-chip {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      max-width: 100%;
      padding: 3px 8px;
      border-radius: 999px;
      background: rgba(0, 0, 0, 0.05);
      color: #52525B;
      font-size: 10.5px;
      font-weight: 600;
      white-space: nowrap;
    }
    .mapboxgl-popup.trek-journey-popup.trek-dark .trek-journey-popup-chip,
    .maplibregl-popup.trek-journey-popup.trek-dark .trek-journey-popup-chip,
    .dark .leaflet-tooltip.trek-journey-tooltip .trek-journey-popup-chip {
      background: rgba(255, 255, 255, 0.1);
      color: #D4D4D8;
    }
    .trek-journey-popup-chip svg { flex: 0 0 auto; opacity: 0.7; }
    .trek-journey-popup-chip span { min-width: 0; overflow: hidden; text-overflow: ellipsis; }
    .trek-journey-popup-place { min-width: 0; }
    .trek-journey-popup-date { flex: 0 0 auto; }
    @keyframes trek-journey-popup-in {
      from { opacity: 0; }
      to { opacity: 1; }
    }
  `,document.head.appendChild(e)}var f=`#64748b`,p=22,m=28,h=14,g=28,_=85.0511287798;function v(e,t,n,r){let i=r*2**n,a=Math.max(-85.0511287798,Math.min(_,e))*Math.PI/180;return{x:(t+180)/360*i,y:(1-Math.log(Math.tan(a)+1/Math.cos(a))/Math.PI)/2*i}}function y(e){let t=e.getZoom();return(e,n)=>v(e,n,t,512)}function b(e,t,n){let r=new Map;for(let i of e){let e=t(i.lat,i.lng),a=`${Math.round(e.x/n)}:${Math.round(e.y/n)}`,o=r.get(a);o?o.push(i):r.set(a,[i])}return[...r.values()].map(e=>({lat:e[0].lat,lng:e[0].lng,members:e}))}function x(e,t=f){return e&&/^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i.test(e)?e:t}function S(e){let t=x(e);return`<svg width="${p}" height="${m}" viewBox="0 0 22 28" fill="none" xmlns="http://www.w3.org/2000/svg" style="display:block;filter:drop-shadow(0 1px 2px rgba(0,0,0,.25))">
    <path d="M11 26.5C11 26.5 20.5 17.4 20.5 10.2C20.5 5 16.25 1.5 11 1.5C5.75 1.5 1.5 5 1.5 10.2C1.5 17.4 11 26.5 11 26.5Z" fill="#ffffff" fill-opacity="0.92" stroke="${t}" stroke-width="2" stroke-dasharray="3 2"/>
    <circle cx="11" cy="10.5" r="3" fill="${t}"/>
  </svg>`}function C(e){return`<svg width="${h}" height="${h}" viewBox="0 0 14 14" xmlns="http://www.w3.org/2000/svg" style="display:block;filter:drop-shadow(0 1px 2px rgba(0,0,0,.3))">
    <circle cx="7" cy="7" r="5.5" fill="${x(e)}" stroke="#ffffff" stroke-width="2"/>
  </svg>`}function w(e,t){let[n,r]=[x(t[0]),x(t[1]??t[0])];return`<svg width="${g}" height="${g}" viewBox="0 0 28 28" xmlns="http://www.w3.org/2000/svg" style="display:block;cursor:pointer;filter:drop-shadow(0 1px 3px rgba(0,0,0,.3))">
    <circle cx="16" cy="12" r="10" fill="#ffffff" stroke="${r}" stroke-width="2"/>
    <circle cx="12" cy="16" r="10" fill="#ffffff" stroke="${n}" stroke-width="2.5"/>
    <text x="12" y="16" text-anchor="middle" dominant-baseline="central" fill="#111827" font-family="'Poppins',system-ui,sans-serif" font-size="10" font-weight="700">${e>99?`99+`:String(e)}</text>
  </svg>`}function T(e){if(e.length>1)return{html:w(e.length,e.map(e=>e.color)),width:g,height:g,anchor:`center`};let t=e[0];return t.kind===`plan`?{html:S(t.color),width:p,height:m,anchor:`bottom`}:{html:C(t.color),width:h,height:h,anchor:`center`}}var E=`<circle cx="22.5" cy="5.5" r="5" fill="#ffffff" stroke="#16a34a" stroke-width="1.2"/><path d="M20.4 5.6l1.5 1.5 2.8-2.9" fill="none" stroke="#16a34a" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>`;function D(e,t){return b(e,t,64)}function O(e,t){let n=t>1?`<span style="position:absolute;top:-6px;right:-6px;min-width:20px;height:20px;padding:0 5px;border-radius:10px;background:#fff;border:1.5px solid rgba(0,0,0,.12);box-shadow:0 1px 4px rgba(0,0,0,.22);display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:800;color:#111827;line-height:1;box-sizing:border-box;">${t}</span>`:``;return`<div style="position:relative;width:48px;height:48px;border-radius:12px;border:3px solid #fff;box-shadow:0 2px 8px rgba(0,0,0,.3);background-image:url('${encodeURI(e)}');background-size:cover;background-position:center;"></div>${n}`}var k=[`plan`,`recorded`,`entries`,`photos`],A={plan:!0,recorded:!0,entries:!0,photos:!0},j={plan:{labelKey:`journey.map.layer.plan`,emptyKey:`journey.map.layer.planEmpty`,unavailableKey:`journey.map.layer.planUnavailable`},recorded:{labelKey:`journey.map.layer.recorded`,emptyKey:`journey.map.layer.recordedEmpty`,unavailableKey:`journey.map.layer.recordedUnavailable`},entries:{labelKey:`journey.map.layer.entries`,emptyKey:`journey.map.layer.entriesEmpty`,unavailableKey:`journey.map.layer.entriesUnavailable`},photos:{labelKey:`journey.map.layer.photos`,emptyKey:`journey.map.layer.photosEmpty`,unavailableKey:`journey.map.layer.photosEmpty`}},M=`trek:journey-map-layers:`;function N(e){if(`journeyId`in e)return`${M}${e.journeyId}`;let t=2166136261;for(let n=0;n<e.token.length;n++)t^=e.token.charCodeAt(n),t=Math.imul(t,16777619);return`${M}pub:${(t>>>0).toString(36)}`}function P(e){if(!e)return A;let t;try{t=JSON.parse(e)}catch{return A}if(!t||typeof t!=`object`||Array.isArray(t))return A;let n=t,r={...A};for(let e of k)typeof n[e]==`boolean`&&(r[e]=n[e]);return r}function F(e){try{return P(window.localStorage.getItem(e))}catch{return A}}function I(e,t){try{window.localStorage.setItem(e,JSON.stringify(t))}catch{}}function L(e){return e?.status===`ok`?e.items:[]}function R(e,t,n){return e?.status===`unavailable`?`unavailable`:e?n>0?`ready`:`empty`:t?`loading`:`idle`}function z({places:e,stays:t,visibility:n,entryIdsOnMap:r,stayColor:i}){let a=[],o=new Set;if(n.plan)for(let t of e){let e=t.entry_id===null?null:String(t.entry_id);n.entries&&e&&r.has(e)?o.add(e):a.push({kind:`plan`,key:`plan:${t.place_id}`,lat:t.lat,lng:t.lng,color:x(t.category_color),place:t})}if(n.entries)for(let e of t)a.push({kind:`stay`,key:`stay:${e.id}`,lat:e.lat,lng:e.lng,color:x(i(e.entry_id)),stay:e});return{marks:a,plannedEntryIds:o}}var B={status:`unavailable`};function V(e){if(e===null)return{places:B,routes:B,stays:B,recordings:B};if(!e)return{};let t=`recordings`in e?e.recordings:void 0;return{places:e.places,routes:e.routes,stays:e.stays,recordings:t}}function H({ownJourney:e,sources:t,loading:n,counts:r,recordedRead:i=`ready`}){let a=[];if(t.places?.status!==`withheld`){let e=t.routes?.status===`unavailable`?`unavailable`:R(t.places,n,r.places+r.routes);a.push({layer:`plan`,count:r.places,state:e})}if(e||t.recordings?.status!==`withheld`){let o=e?U(i,r.recordedDays):R(t.recordings,n,r.recordedDays);a.push({layer:`recorded`,count:r.recordedDays,state:o})}let o=t.stays?.status===`unavailable`?`unavailable`:r.entries+r.stays>0?`ready`:`empty`;return a.push({layer:`entries`,count:r.entries,state:o}),a.push({layer:`photos`,count:r.photos,state:r.photos>0?`ready`:`empty`}),a}function U(e,t){return e===`unavailable`?`unavailable`:t>0?`ready`:e===`loading`?`loading`:`empty`}function W(e){return!e.kind||e.kind===`trip_gpx`}var G=864e5;function K(e){let t=Date.parse(`${e.slice(0,10)}T00:00:00Z`);return Number.isNaN(t)?null:Math.round(t/G)}function q(e){let t=new Set;for(let n of e){if(W(n)||!n.date||n.points.length<2)continue;let e=K(n.date);e!==null&&t.add(e)}return t}function J(e,t,n){let r=K(e),i=K(t);if(r===null||i===null)return!1;let a=Math.min(r,i),o=Math.max(r,i);if(o-a+1>n.size)return!1;for(let e=a;e<=o;e++)if(!n.has(e))return!1;return!0}function Y(e,t){let n={open:[],covered:[]},r=q(t),i=null,a=!1;for(let t=1;t<e.length;t++){let o=e[t-1],s=e[t],c=J(o.date,s.date,r);i&&c===a||(i=[[o.lat,o.lng]],(c?n.covered:n.open).push(i),a=c),i.push([s.lat,s.lng])}return n}function X(e){return e.entries&&!e.recorded}function Z(e,t,r=null){let i=[];for(let t of e)i.push(t.lng);for(let e of t)for(let[,t]of e.points)i.push(t);return n(i,r)}function Q(e,t,n){if(e)return[i(e,t)];let a=r(t);if(!n)return[a];let o=a.some(([,e])=>e<-180),s=a.some(([,e])=>e>180);if(!o&&!s)return[a];let c=o?360:-360;return[a,a.map(([e,t])=>[e,t+c])]}function $(e,n,r){return[n,t(e,r)]}export{a as C,c as E,T as S,s as T,O as _,Y as a,b,H as c,L as d,N as f,D as g,I as h,X as i,z as l,V as m,Q as n,A as o,F as p,Z as r,j as s,$ as t,W as u,E as v,d as w,y as x,f as y};