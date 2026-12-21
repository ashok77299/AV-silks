import { useState } from "react";
import { useLocale } from "../context/LocaleContext";
import { imageLabel } from "../services/mobileText.mjs";

export default function ProductPhoto({src,alt,className,style,loading="lazy",...props}){
  const {locale}=useLocale();
  const [failed,setFailed]=useState(null);
  const label=imageLabel(locale);
  if(!src || failed===src) return (
    <div className={className} role="img" aria-label={alt+" · "+label}
      style={{...style,display:"grid",placeItems:"center",padding:5,boxSizing:"border-box",
        background:"#faf3e9",color:"#63292a",textAlign:"center",fontSize:className?12:14,
        overflowWrap:"anywhere",cursor:"default"}}>
      {label}
    </div>
  );
  return <img {...props} className={className} style={style} src={src} alt={alt}
    loading={loading} decoding="async" onError={()=>setFailed(src)} />;
}
