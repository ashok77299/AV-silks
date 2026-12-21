import {productPhotos} from "./productPhotos.mjs";
const images={
 en:"Image coming soon",
 te:"ఫోటో త్వరలో వస్తుంది",
 hi:"फ़ोटो जल्द आएगी",
 ta:"படம் விரைவில் வரும்",
 kn:"ಚಿತ್ರ ಶೀಘ್ರದಲ್ಲೇ ಲಭ್ಯ"
};
export function imageLabel(locale){
 const k=String(locale).toLowerCase().split(/[-_]/)[0];
 return Object.hasOwn(images,k)?images[k]:images.en;
}
export function cardSource(product){
 return productPhotos(product)[0] || "";
}
