import{i as e}from"./rolldown-runtime-vfrPO-fZ.js";import{_ as t,t as n}from"./vendor-react-B0OdGgUs.js";import{Ci as r,Co as i,No as a,Po as o,a as s}from"./vendor-icons-eHq4juAM.js";import{i as c}from"./haptics-_pi2Gk4x.js";var l=e(t(),1),u=0;function d({exitMs:e,restorePrevious:t}){let[n,r]=(0,l.useState)([]),i=(0,l.useRef)([]);(0,l.useEffect)(()=>{let e=i.current;return()=>e.forEach(clearTimeout)},[]);let a=(0,l.useCallback)(t=>{r(e=>e.map(e=>e.id===t?{...e,removing:!0}:e));let n=setTimeout(()=>{r(e=>e.filter(e=>e.id!==t))},e);i.current.push(n)},[e]),o=(0,l.useCallback)((e,t=`info`,n=3e3)=>{let o=++u;if(r(r=>[...r,{id:o,message:e,type:t,duration:n,removing:!1}]),c(t),n>0){let e=setTimeout(()=>a(o),n);i.current.push(e)}return o},[a]);return(0,l.useEffect)(()=>{let e=window.__addToast;return window.__addToast=o,()=>{t?window.__addToast=e:delete window.__addToast}},[o,t]),{toasts:n,dismissToast:a}}var f=n(),p={success:`#22c55e`,error:`#ef4444`,warning:`#f59e0b`,info:`#6366f1`};function m(){let{toasts:e,dismissToast:t}=d({exitMs:400,restorePrevious:!1}),n={success:(0,f.jsx)(a,{size:18,style:{color:p.success,flexShrink:0}}),error:(0,f.jsx)(i,{size:18,style:{color:p.error,flexShrink:0}}),warning:(0,f.jsx)(o,{size:18,style:{color:p.warning,flexShrink:0}}),info:(0,f.jsx)(r,{size:18,style:{color:p.info,flexShrink:0}})};return(0,f.jsxs)(f.Fragment,{children:[(0,f.jsx)(`style`,{children:`
        @keyframes toast-in {
          from { opacity: 0; transform: translateY(16px) scale(0.95); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes toast-out {
          from { opacity: 1; transform: translateY(0) scale(1); }
          to { opacity: 0; transform: translateY(8px) scale(0.95); }
        }
        .nomad-toast {
          background: rgba(255, 255, 255, 0.65);
          border: 1px solid rgba(0, 0, 0, 0.06);
          box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1), inset 0 0.5px 0 rgba(255,255,255,0.5);
        }
        .nomad-toast span { color: rgba(0, 0, 0, 0.8) !important; }
        .dark .nomad-toast {
          background: rgba(30, 30, 40, 0.55);
          border: 1px solid rgba(255, 255, 255, 0.1);
          box-shadow: 0 8px 32px rgba(0, 0, 0, 0.25), inset 0 0.5px 0 rgba(255,255,255,0.08);
        }
        .dark .nomad-toast span { color: rgba(255, 255, 255, 0.9) !important; }
        .nomad-toast-close { color: rgba(0, 0, 0, 0.4); }
        .dark .nomad-toast-close { color: rgba(255, 255, 255, 0.4); }
      `}),(0,f.jsx)(`div`,{style:{position:`fixed`,bottom:24,left:`50%`,transform:`translateX(-50%)`,zIndex:1e5,display:`flex`,flexDirection:`column-reverse`,gap:8,pointerEvents:`none`,maxWidth:420,width:`100%`,padding:`0 16px`},children:e.map(e=>(0,f.jsxs)(`div`,{className:`nomad-toast`,style:{display:`flex`,alignItems:`center`,gap:10,padding:`10px 14px`,borderRadius:14,backdropFilter:`blur(24px) saturate(180%)`,WebkitBackdropFilter:`blur(24px) saturate(180%)`,pointerEvents:`auto`,animation:e.removing?`toast-out 0.35s ease forwards`:`toast-in 0.35s cubic-bezier(0.16,1,0.3,1) forwards`},children:[n[e.type]||n.info,(0,f.jsx)(`span`,{style:{flex:1,fontSize:`calc(13px * var(--fs-scale-body, 1))`,fontWeight:500,color:`rgba(255, 255, 255, 0.9)`,lineHeight:1.4,fontFamily:`var(--font-system)`},children:e.message}),(0,f.jsx)(`button`,{type:`button`,onClick:()=>t(e.id),className:`nomad-toast-close`,style:{background:`none`,border:`none`,cursor:`pointer`,display:`flex`,padding:2,flexShrink:0,borderRadius:6,transition:`opacity 0.15s`,opacity:.35},onMouseEnter:e=>e.currentTarget.style.opacity=`0.7`,onMouseLeave:e=>e.currentTarget.style.opacity=`0.35`,children:(0,f.jsx)(s,{size:14})})]},e.id))})]})}var h=()=>(0,l.useMemo)(()=>{let e=(e,t,n)=>{window.__addToast&&window.__addToast(e,t,n)};return{success:(t,n)=>e(t,`success`,n),error:(t,n)=>e(t,`error`,n),warning:(t,n)=>e(t,`warning`,n),info:(t,n)=>e(t,`info`,n)}},[]);export{h as n,d as r,m as t};