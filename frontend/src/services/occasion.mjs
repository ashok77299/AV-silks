import {parseNaturalLanguageQuery} from "./naturalLanguageFilters.js";
import {filterProductsByQuery} from "./searchMatching.js";

const wedding=/పెళ్లి|పెళ్ళి|వివాహ|\b(wedding|bridal)\b/i;
const festival=/పండుగ|పండగ|దీపావళి|సంక్రాంతి|దసరా|\b(festive|festival|diwali|sankranti|dasara)\b/i;

export function occasion(products,text,locale="te",topic=null){
 if(topic&&topic!=="wedding")return null;
 const q=String(text??"").trim().slice(0,120).normalize("NFC");
 const w=wedding.test(q), f=festival.test(q);
 if(!w&&!f)return null;
 const te=/[\u0c00-\u0c7f]/u.test(q)||/^te/i.test(locale);
 const say=(a,b)=>te?a:b;
 const none=message=>({message,rows:[]});
 if(w&&f)return none(say("పెళ్లి లేదా పండుగలో ఒక సందర్భాన్ని ఎంచుకోండి.","Please pick wedding or festival."));
 const filters=parseNaturalLanguageQuery(q,locale);
 let {minPrice:min,maxPrice:max,textQuery:terms}=filters;
 if(filters.impossible||/[0-9౦-౯]/.test(terms)||max===0||/[-−]\s*₹?\s*\d/.test(q)){
   return none(say("ధరను ‘పెళ్లి ₹5000 లోపు’ లాగా చెప్పండి.","Try a budget such as wedding under 5000."));
 }
 terms=terms.replace(/ఏ\s*చీర\s*మంచిది[?!.]*/gu,' ').replace(/పెళ్లి(కి)?|పెళ్ళి(కి)?|వివాహానికి|వివాహం|పండుగ(కు|కి)?|పండగ(కు|కి)?|దీపావళి(కి)?|సంక్రాంతి(కి)?|దసరా(కి)?|సలహా|కావాలి|చూపండి|చూపించండి|చీరలు|చీర|\b(for|a|the|show|me|wedding|bridal|festival|festive|diwali|sankranti|dasara|sarees?|saris?)\b/gi," ").trim();
 const valid=(Array.isArray(products)?products:[]).filter(p=>
   p?.active===true && typeof p.id==="string" && p.id.trim() && !p.id.includes("/") &&
   p.id!=="." && p.id!==".." && typeof p.name==="string" && p.name.trim() &&
   Number.isSafeInteger(p.stock)&&p.stock>0&&Number.isFinite(p.price)&&p.price>0&&
   (min===null||p.price>=min)&&(max===null||p.price<=max));
 const pool=terms?filterProductsByQuery(valid,terms,locale):valid;
 const exact=pool.filter(p=>(w?wedding:festival).test([p.name,p.category,p.description].join(" ")));
 const tip=w?say("పెళ్లికి జరీ అంచు, ఎక్కువసేపు కట్టుకోవాలంటే తేలికైన నేత పరిశీలించండి.","For weddings consider zari borders, or a light weave for long wear."):
 say("పండుగకు నచ్చిన రంగుతో పాటు రోజంతా సౌకర్యంగా ఉండే నేతను చూడండి.","For festivals consider a favourite colour and a comfortable weave.");
 const label=exact.length?say("కేటలాగ్‌లో ఈ సందర్భం ప్రస్తావించినవి","Occasion mentioned in the catalogue"):
 pool.length?say("సందర్భం సరిపోలలేదు. ఇతర ఎంపికలు","No occasion match. Other options"):
 say("సరిపోలే స్టాక్ లేదు.","No matching stock.");
 return {message:tip+" "+label,rows:[...(exact.length?exact:pool)].sort((a,b)=>a.price-b.price)
 .slice(0,4).map(({id,name,price})=>({id,name,price}))};
}
