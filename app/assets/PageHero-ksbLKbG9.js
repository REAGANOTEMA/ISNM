import{c as m,r as h,j as e,C as u,L as _}from"./index-kX4ary9q.js";/**
 * @license lucide-react v0.446.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const j=m("ChevronRight",[["path",{d:"m9 18 6-6-6-6",key:"mthhwq"}]]),f="data:image/svg+xml;utf8,"+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800" viewBox="0 0 1200 800">
      <defs>
        <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#0e1747"/>
          <stop offset="100%" stop-color="#1a237e"/>
        </linearGradient>
      </defs>
      <rect width="1200" height="800" fill="url(#g)"/>
      <circle cx="600" cy="360" r="78" fill="none" stroke="#ffd700" stroke-width="4" opacity="0.9"/>
      <path d="M600 320v50l34 20" fill="none" stroke="#ffd700" stroke-width="4" stroke-linecap="round"/>
      <text x="600" y="500" text-anchor="middle" font-family="Georgia,serif" font-size="34" fill="#fff8dc">ISNM</text>
      <text x="600" y="540" text-anchor="middle" font-family="Arial,sans-serif" font-size="18" fill="#ffe97a" letter-spacing="4">IMAGE UNAVAILABLE</text>
    </svg>`);function v({src:i,alt:o,className:n="",eager:a=!1,sizes:t,style:l,fallbackSrc:r}){const[s,c]=h.useState(i),[g,x]=h.useState(!1),p=d=>{if(!g&&r&&s!==r){c(r),x(!0);return}d.currentTarget.src!==f&&(d.currentTarget.src=f)};return e.jsx("img",{src:s,alt:o,className:n,loading:a?"eager":"lazy",decoding:"async",sizes:t,style:l,onError:p})}function w({eyebrow:i,title:o,subtitle:n,image:a,crumbs:t,actions:l,align:r="left"}){return e.jsxs("section",{className:`page-hero page-hero--${r}${a?" has-image":""}`,children:[a?e.jsx("div",{className:"page-hero__media","aria-hidden":"true",children:e.jsx(v,{src:a,alt:"",className:"page-hero__img",eager:!0,sizes:"100vw"})}):null,e.jsx("div",{className:"page-hero__veil","aria-hidden":"true"}),e.jsxs(u,{className:"page-hero__inner",children:[t&&t.length>0?e.jsx("nav",{className:"page-hero__crumbs","aria-label":"Breadcrumb",children:t.map((s,c)=>e.jsxs("span",{className:"page-hero__crumb",children:[s.to?e.jsx(_,{to:s.to,children:s.label}):e.jsx("span",{children:s.label}),e.jsx(j,{size:13,"aria-hidden":"true"})]},`${s.label}-${c}`))}):null,i?e.jsx("p",{className:"eyebrow eyebrow--light",children:i}):null,e.jsx("h1",{className:"page-hero__title",children:o}),n?e.jsx("p",{className:"page-hero__subtitle",children:n}):null,l?e.jsx("div",{className:"page-hero__actions",children:l}):null]})]})}export{w as P,v as S};
