import{c as d,r as t,j as s}from"./index-DHvyRYDh.js";/**
 * @license lucide-react v0.446.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const l=d("Plus",[["path",{d:"M5 12h14",key:"1ays0h"}],["path",{d:"M12 5v14",key:"s699le"}]]);function u({items:a}){var c,r;const[o,i]=t.useState((r=(c=a[0])==null?void 0:c.id)!=null?r:null);return s.jsx("div",{className:"accordion",children:a.map(n=>{const e=o===n.id;return s.jsxs("div",{className:`accordion__item${e?" is-open":""}`,children:[s.jsxs("button",{type:"button",className:"accordion__trigger","aria-expanded":e,onClick:()=>i(e?null:n.id),children:[s.jsx("span",{children:n.question}),s.jsx(l,{size:18,className:"accordion__icon","aria-hidden":"true"})]}),s.jsx("div",{className:"accordion__panel",role:"region",children:s.jsx("p",{children:n.answer})})]},n.id)})})}export{u as A};
