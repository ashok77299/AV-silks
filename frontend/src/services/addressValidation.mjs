export function validateAddress(data={}){
const errors={};
const clean={};

const fields={
name:[2,80,"పూర్తి పేరు"],
phone:[10,10,"మొబైల్ నంబర్"],
house:[1,60,"ఇంటి నంబర్"],
street:[2,120,"వీధి / ప్రాంతం"],
city:[2,80,"గ్రామం / పట్టణం"],
district:[2,80,"జిల్లా"],
state:[2,80,"రాష్ట్రం"],
pin:[6,6,"PIN Code"],
landmark:[0,120,"Landmark"]
};

for(const [key,[min,max,label]] of Object.entries(fields)){
const raw=data?.[key];
const value=typeof raw==="string"?raw.trim():"";
clean[key]=value;

if(value.length<min||value.length>max||
/[\u0000-\u001f\u007f<>]/u.test(value)){
errors[key]=label+" సరిగ్గా నమోదు చేయండి";
}
}

if(!/^[6-9][0-9]{9}$/.test(clean.phone))
errors.phone="సరైన 10 అంకెల మొబైల్ నంబర్ ఇవ్వండి";

if(!/^[1-9][0-9]{5}$/.test(clean.pin))
errors.pin="సరైన 6 అంకెల PIN Code ఇవ్వండి";

if(!/\p{L}/u.test(clean.name)||
/\p{N}/u.test(clean.name))
errors.name="సరైన పేరు నమోదు చేయండి";

return {
ok:Object.keys(errors).length===0,
errors,
clean
};
}
