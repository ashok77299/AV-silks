export function productPhotos(product){
 const candidates=[product?.image,product?.imageUrl,...(Array.isArray(product?.images)?product.images:[])];
 return [...new Set(candidates.filter(v=>typeof v==="string").map(v=>v.trim()).filter(Boolean))];
}
export function cartPhoto(products,id){
 return productPhotos(products?.find(p=>p.id===id))[0] || "";
}
