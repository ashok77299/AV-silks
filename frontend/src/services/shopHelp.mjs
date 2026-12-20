const topics=[
 ["support",/సపోర్ట్|సహాయం|సంప్రదించ|కస్టమర్ కేర్|\b(support|help|contact|customer care|whatsapp)\b/i,
 "కింద ఒక సమస్యను ఎంచుకోండి. ఇది ఆటోమేటిక్ సహాయం. ఈ చాట్ ద్వారా షాపుకు మెసేజ్ వెళ్లదు.",
 "Choose a topic below. This is automated help. No message is sent to the shop."],
 ["cart",/కార్ట్|కార్టు|బ్యాగ్|\b(cart|bag|basket)\b/i,
 "కార్ట్ తెరిచి ప్రస్తుత ధర, స్టాక్ చూడండి. స్టాక్ తగ్గితే సంఖ్య తగ్గించండి. అందుబాటులో లేని చీరను తీసేయండి. కార్ట్‌లో ఉంచితే ఆర్డర్ నమోదు కాదు.",
 "Open the cart and check price and stock. Reduce the quantity or remove unavailable items. Adding to the cart does not place an order.","/cart"],
 ["reset",/మర్చిపోయ|మరిచిపోయ|రీసెట్|\b(forgot|forgotten|reset)\b/i,
 "ఈమెయిల్ ఖాతా అయితే లాగిన్ పేజీలో పాస్‌వర్డ్ మర్చిపోయారా ఎంపికను నొక్కండి. నమోదు చేసిన ఈమెయిల్ ఇవ్వండి. ఇన్‌బాక్స్, స్పామ్ చూడండి. రీసెట్ లింక్‌ను పంచుకోకండి.",
 "For email sign-in, choose Forgot password on the login page. Enter your registered email there. Check inbox and spam. Keep the reset link private.","/login"],
 ["verify",/ఈమెయిల్ ధృవీకరణ|వెరిఫికేషన్|\b(verify email|email verification|verify my email)\b/i,
 "నమోదు చేసిన ఈమెయిల్ ఇన్‌బాక్స్, స్పామ్ చూడండి. ధృవీకరణ లింక్ తెరిచి సైట్‌కు తిరిగి వచ్చి లాగిన్ చేయండి.",
 "Check your registered inbox and spam folder. Open the verification link, return to the site and sign in.","/login"],
 ["returns",/రిటర్న్|వాపసు|మార్పిడి|రీఫండ్|\b(returns?|exchange|refunds?)\b/i,
 "రిటర్న్ గడువు, మార్పిడి నియమాలు ఇక్కడ నమోదు కాలేదు. కొనుగోలు ముందు షాపుతో నిర్ధారించుకోండి.",
 "Return windows and exchange terms are not listed here. Confirm them with the shop before buying."],
 ["delivery",/డెలివరీ|షిప్పింగ్|\b(delivery|shipping|dispatch)\b/i,
 "డెలివరీ తేదీ, రవాణా ఖర్చు ఇక్కడ అందుబాటులో లేవు. షాపుతో నిర్ధారించుకోండి.",
 "Delivery dates and shipping fees are unavailable here. Please check with the shop."],
 ["orders",/నా ఆర్డర్|ఆర్డర్ స్థితి|ఆర్డర్లు|ఆర్డర్స్|\b(my orders?|show orders|track (my )?order|order status)\b/i,
 "లాగిన్ అయ్యాక నా ఆర్డర్లు తెరవండి. ఈ చాట్ మీ ఆర్డర్ స్థితిని చదవదు.",
 "Sign in and open My Orders. This chat cannot see your order status.","/orders"],
 ["care",/ఉతక|ఉతుకు|ఉతిక|సంరక్షణ|భద్రపర|వాష్|\b(wash(ing)?|care|dry clean|store silk)\b/i,
 "ముందుగా చీరపై ఉన్న సంరక్షణ సూచనలు చూడండి. డ్రై క్లీనింగ్ మాత్రమే అని ఉంటే ఇంట్లో ఉతకవద్దు. పొడి ప్రదేశంలో శుభ్రమైన కాటన్ వస్త్రంలో చుట్టి ఉంచండి.",
 "Check the care label first. If it says dry clean only, avoid home washing. Store in a clean cotton wrap in a dry place."],
 ["wedding",/పెళ్లి|పెళ్ళి|వివాహ|\b(wedding|bridal)\b/i,
 "పెళ్లికి పెద్ద జరీ అంచు వేడుకకు ప్రత్యేకంగా కనిపిస్తుంది. ఎక్కువసేపు కట్టుకుంటే తేలికైన నేతను పరిశీలించండి. ధరతో వెతకడానికి ‘పట్టు ₹5000 లోపు’ అని అడగండి.",
 "For a wedding, consider a wide zari border for a festive look or a lighter weave for long wear. Try “silk under 5000” to search by budget."],
 ["login",/లాగిన్|లాగ్ ఇన్|పాస్‌వర్డ్|పాస్వర్డ్|\b(log ?in|sign in|password)\b/i,
 "లాగిన్ పేజీలో Google లేదా ఈమెయిల్ ఎంచుకోండి. పాస్‌వర్డ్, OTP చాట్‌లో పంచుకోకండి.",
 "Choose Google or email on the login page. Never share passwords or one-time codes in chat.","/login"],
 ["hi",/^(hi|hello|హాయ్|నమస్తే|నమస్కారం)[!?. ]*$/i,
 "స్వాగతం! చీరల ఎంపిక, సంరక్షణ, లాగిన్ గురించి అడగండి.",
 "Welcome! Ask about choosing a saree, fabric care or signing in."]
];

export function shopHelp(text,brand,locale="te"){
 if(typeof text!=="string" || typeof brand!=="string" || !brand.trim()) return null;
 const q=text.trim().slice(0,120).normalize("NFC");
 const found=topics.filter(([,pattern])=>pattern.test(q));
 const matches=found.filter(([id])=>{
   if(id==="support"&&found.length>1)return false;
   if(id==="login"&&found.some(([k])=>k==="reset"||k==="verify"))return false;
   if(id==="care"&&/customer care/i.test(q)&&!/(silk|wash|పట్టు)/i.test(q))return false;
   return true;
 });
 if(!matches.length&&found.some(([id])=>id==="support"))matches.push(found.find(([id])=>id==="support"));
 if(!matches.length)return null;
 const telugu=/[\u0C00-\u0C7F]/u.test(q)||/^te(?:[-_]|$)/i.test(locale);
 if(matches.length>1){
   const names={
     cart:["కార్ట్","Cart"],reset:["పాస్‌వర్డ్ రీసెట్","Reset password"],verify:["ఈమెయిల్ ధృవీకరణ","Verify email"],
     returns:["రిటర్న్","Return"],delivery:["డెలివరీ","Delivery"],
     care:["సంరక్షణ","Care"],orders:["నా ఆర్డర్లు","My orders"],
     wedding:["పెళ్లి సలహా","Wedding"],login:["లాగిన్","Login"]
   };
   return {id:"clarify",brand:brand.trim(),path:null,
     message:telugu?"ముందుగా ఏ విషయం గురించి తెలుసుకోవాలి?":"Which topic should we cover first?",
     options:matches.map(([key])=>names[key][telugu?0:1])};
 }
 const [id,,te,en,path]=matches[0];
 if(id==="support")return {id,brand:brand.trim(),message:telugu?te:en,path:null,
 options:telugu?["లాగిన్","పాస్‌వర్డ్ రీసెట్","ఈమెయిల్ ధృవీకరణ","కార్ట్","నా ఆర్డర్లు","రిటర్న్"]:
 ["Login","Reset password","Verify email","Cart","My orders","Return"]};
 return {id,brand:brand.trim(),message:telugu?te:en,path:path||null};
}
