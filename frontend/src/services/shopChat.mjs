import {filterProductsByQuery} from "./searchMatching.js";
export function answer(products,question,locale="te"){
 const query=question.trim().slice(0,120)
   .replace(/పట్టు\s+చీరలు(?=\s|[?!.]|$)/gu,"పట్టు")
   .replace(/\s+(చూపించండి|చూపండి|కావాలి|ఉన్నాయా)[? ]*$/u,"").trim();
 if(!query || !/[\p{L}\p{N}]/u.test(query)) return [];
 const list=products.filter(p=>p?.active===true &&
  typeof p.id==="string" && p.id.trim() && !p.id.includes("/") &&
  p.id!=="." && p.id!==".." &&
  Number.isSafeInteger(p.stock) && p.stock>0 &&
  Number.isFinite(p.price) && p.price>0 && p.name);
 return filterProductsByQuery(list,query,locale)
  .sort((a,b)=>a.price-b.price).slice(0,4)
  .map(({id,name,price})=>({id,name,price}));
}
