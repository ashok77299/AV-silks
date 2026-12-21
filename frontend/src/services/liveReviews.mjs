// A single product per mounted view. Review grants are fetched once per visit.
export function watchReviews({db,pid,uid,admin,sdk},publish,fail){
 const {collection,doc,query,where,getDocsFromServer,onSnapshot}=sdk;
 const list=collection(db,"products",pid,"reviews");
 const stops=new Set();
 let active=true,rows=null,flags=uid?null:[],mine=uid&&!admin?null:[];
 const startup=setTimeout(()=>error(Error("Reviews unavailable")),20000);
 function stop(){
  clearTimeout(startup);
  active=false;
  for(const off of stops)off();
  stops.clear();
 }
 function error(e){
  if(!active)return;
  stop();
  fail(e);
 }
 function emit(){
  if(active&&rows&&flags&&mine){clearTimeout(startup);publish({rows,flags,mine})}
 }
 function watch(ref,apply){
  if(!active)return;
  const off=onSnapshot(ref,{includeMetadataChanges:true},snap=>{
   if(!active||snap.metadata.fromCache||snap.metadata.hasPendingWrites)return;
   try{apply(snap);emit()}catch(e){error(e)}
  },error);
  if(active)stops.add(off);else off();
 }
 async function start(){
  watch(admin?list:query(list,where("status","==","approved")),snap=>{
   rows=snap.docs.map(d=>({...d.data(),key:d.id})).filter(r=>admin||r.status==="approved");
  });
  if(!uid||!active)return;
  const reports=collection(db,"products",pid,"reviewReports");
  watch(query(reports,admin?where("status","==","open"):where("userId","==",uid)),snap=>{
   flags=snap.docs.map(d=>({...d.data(),id:d.id}));
  });
  if(admin||!active)return;
  const keys=await getDocsFromServer(query(collection(db,"products",pid,"reviewKeys"),where("userId","==",uid)));
  if(!active)return;
  const grants=new Map();
  if(!keys.docs.length){mine=[];emit();return}
  for(const key of keys.docs){
   watch(doc(list,key.id),snap=>{
    grants.set(key.id,{key:key.id,status:snap.data()?.status});
    if(grants.size===keys.docs.length)mine=keys.docs.map(k=>grants.get(k.id));
   });
  }
 }
 start().catch(error);
 return stop;
}
