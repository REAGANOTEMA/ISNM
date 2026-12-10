import{r as s,j as p}from"./index-CnBqsQ0o.js";const o="data:image/svg+xml;utf8,"+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800" viewBox="0 0 1200 800">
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
    </svg>`);function h({src:i,alt:n,className:a="",eager:f=!1,sizes:l,style:d,fallbackSrc:t}){const[e,c]=s.useState(i),[g,x]=s.useState(!1),m=r=>{if(!g&&t&&e!==t){c(t),x(!0);return}r.currentTarget.src!==o&&(r.currentTarget.src=o)};return p.jsx("img",{src:e,alt:n,className:a,loading:f?"eager":"lazy",decoding:"async",sizes:l,style:d,onError:m})}export{h as S};
