import{c as v,r as m,j as e,m as _,C as w,L as y}from"./index-BTDc6JPi.js";import{B as b}from"./badge-check-C8S5noDo.js";/**
 * @license lucide-react v0.446.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const k=v("ChevronRight",[["path",{d:"m9 18 6-6-6-6",key:"mthhwq"}]]),f="data:image/svg+xml;utf8,"+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800" viewBox="0 0 1200 800">
      <defs>
        <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#38231d"/>
          <stop offset="52%" stop-color="#4a2e22"/>
          <stop offset="100%" stop-color="#164e73"/>
        </linearGradient>
      </defs>
      <rect width="1200" height="800" fill="url(#g)"/>
      <circle cx="600" cy="360" r="78" fill="none" stroke="#8fc0d8" stroke-width="4" opacity="0.9"/>
      <path d="M600 320v50l34 20" fill="none" stroke="#8fc0d8" stroke-width="4" stroke-linecap="round"/>
      <text x="600" y="500" text-anchor="middle" font-family="Georgia,serif" font-size="34" fill="#fff9f0">ISNM</text>
      <text x="600" y="540" text-anchor="middle" font-family="Arial,sans-serif" font-size="18" fill="#8fcfae" letter-spacing="4">IMAGE UNAVAILABLE</text>
    </svg>`);function C({src:s,alt:r,className:o="",eager:t=!1,sizes:n,style:c,fallbackSrc:i}){const[h,l]=m.useState(s),[p,d]=m.useState(!1),g=a=>{if(!p&&i&&h!==i){l(i),d(!0);return}a.currentTarget.src!==f&&(a.currentTarget.src=f)};return e.jsx("img",{src:h,alt:r,className:o,loading:t?"eager":"lazy",decoding:"async",sizes:n,style:c,onError:g})}const x=["images/general-overview.jpeg","images/students-in-class.jpg","images/skills-lab-nurses.jpeg","images/guets-official.jpg","images/graduation-celebrations.jpg","images/certificate-students-good-for-hero-andsome-pages-as-well.jpg"].map(_),u=["chocolate","medical","green","cream"];function j(s){let r=0;for(let o=0;o<s.length;o++)r=r*31+s.charCodeAt(o)>>>0;return r}function A(s){return x[j(s)%x.length]}function L(s){return u[j(s)%u.length]}function I({eyebrow:s,title:r,subtitle:o,image:t,crumbs:n,actions:c,align:i="left",tone:h,highlights:l}){const d=(t?/^(https?:|data:|\/)/i.test(t)?t:_(t.startsWith("images/")?t:`images/${t}`):void 0)||A(r||"isnm"),g=h||L(r||"isnm");return e.jsxs("section",{className:`page-hero page-hero--${i} page-hero--tone-${g}${t?" has-image":""}`,children:[e.jsx("div",{className:"page-hero__media","aria-hidden":"true",children:e.jsx(C,{src:d,alt:"",className:"page-hero__img",eager:!0,sizes:"100vw"})}),e.jsx("div",{className:"page-hero__veil","aria-hidden":"true"}),e.jsxs("div",{className:"page-hero__ambient","aria-hidden":"true",children:[e.jsx("span",{className:"page-hero__orb page-hero__orb--a"}),e.jsx("span",{className:"page-hero__orb page-hero__orb--b"}),e.jsx("span",{className:"page-hero__grid"}),e.jsx("span",{className:"page-hero__frame"})]}),e.jsxs(w,{className:"page-hero__inner",children:[n&&n.length>0?e.jsx("nav",{className:"page-hero__crumbs","aria-label":"Breadcrumb",children:n.map((a,N)=>e.jsxs("span",{className:"page-hero__crumb",children:[a.to?e.jsx(y,{to:a.to,children:a.label}):e.jsx("span",{children:a.label}),e.jsx(k,{size:13,"aria-hidden":"true"})]},`${a.label}-${N}`))}):null,s?e.jsx("p",{className:"eyebrow eyebrow--light",children:s}):null,e.jsx("h1",{className:"page-hero__title",children:r}),o?e.jsx("p",{className:"page-hero__subtitle",children:o}):null,c?e.jsx("div",{className:"page-hero__actions",children:c}):null,l&&l.length>0?e.jsx("ul",{className:"page-hero__chips",children:l.map(a=>e.jsxs("li",{className:"page-hero__chip",children:[e.jsx(b,{size:15,"aria-hidden":"true"}),a]},a))}):null]})]})}export{I as P,C as S};
