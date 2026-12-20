export function validateCartItem(item,product){

if(!item?.id||!product?.id||
item.id!==product.id){
return {ok:false,reason:"PRODUCT_MISSING"};
}

if(product.active!==true){
return {ok:false,reason:"INACTIVE"};
}

const stock=product.stock;
const price=product.salePrice??product.price;
const quantity=item.quantity;

if(!Number.isSafeInteger(stock)||stock<=0){
return {ok:false,reason:"OUT_OF_STOCK"};
}

if(!Number.isFinite(price)||price<=0||
price>10000000){
return {ok:false,reason:"INVALID_PRICE"};
}

if(!Number.isSafeInteger(quantity)||
quantity<1||quantity>10){
return {ok:false,reason:"INVALID_QUANTITY"};
}

if(quantity>stock){
return {ok:false,reason:"STOCK_LIMIT"};
}

const paise=Math.round(price*100);

if(Math.abs(price*100-paise)>0.000001){
return {ok:false,reason:"INVALID_PRICE"};
}

return {
ok:true,
id:product.id,
price,
stock,
quantity,
total:paise*quantity/100,
priceChanged:item.price!==price,
stockChanged:item.stock!==stock
};
}
