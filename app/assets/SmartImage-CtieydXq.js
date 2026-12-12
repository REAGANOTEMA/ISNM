import{r as o,j as m}from"./index-UPL1NdfG.js";const s="data:image/svg+xml;utf8,"+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800" viewBox="0 0 1200 800">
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
    </svg>`);function h({src:i,alt:n,className:f="",eager:a=!1,sizes:l,style:c,fallbackSrc:t}){const[e,d]=o.useState(i),[g,x]=o.useState(!1),p=r=>{if(!g&&t&&e!==t){d(t),x(!0);return}r.currentTarget.src!==s&&(r.currentTarget.src=s)};return m.jsx("img",{src:e,alt:n,className:f,loading:a?"eager":"lazy",decoding:"async",sizes:l,style:c,onError:p})}export{h as S};
