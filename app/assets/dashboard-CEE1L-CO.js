import{c as r,g as n}from"./index-BSROCtGf.js";/**
 * @license lucide-react v0.446.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const i=r("ChartColumn",[["path",{d:"M3 3v16a2 2 0 0 0 2 2h16",key:"c24i48"}],["path",{d:"M18 17V9",key:"2bz60n"}],["path",{d:"M13 17V5",key:"1frdt8"}],["path",{d:"M8 17v-3",key:"17ska0"}]]);/**
 * @license lucide-react v0.446.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const c=r("CreditCard",[["rect",{width:"20",height:"14",x:"2",y:"5",rx:"2",key:"ynyp8z"}],["line",{x1:"2",x2:"22",y1:"10",y2:"10",key:"1b3vmo"}]]);/**
 * @license lucide-react v0.446.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const y=r("TriangleAlert",[["path",{d:"m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3",key:"wmoenq"}],["path",{d:"M12 9v4",key:"juzpu7"}],["path",{d:"M12 17h.01",key:"p32p05"}]]),u={getOverview:(e,o)=>{const t=new URLSearchParams;e!=null&&e.range&&t.set("range",e.range),e!=null&&e.from&&t.set("from",e.from),e!=null&&e.to&&t.set("to",e.to);const d=t.toString()?`?${t.toString()}`:"";return n(`/dashboard/overview${d}`,o)},getModules:e=>n("/dashboard/modules",e),getModule:(e,o)=>{const t=new URLSearchParams({key:e});return n(`/dashboard/module?${t.toString()}`,o).then(d=>d.module)}};export{c as C,y as T,i as a,u as d};
