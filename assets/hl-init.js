import{drawer}from"./vendor/hairline.js";
const el=document.getElementById("hl-fig");
if(el&&!matchMedia("(prefers-reduced-motion:reduce)").matches){drawer(el,{play:true,theme:"dark",label:el.dataset.label||"Documents"})}
