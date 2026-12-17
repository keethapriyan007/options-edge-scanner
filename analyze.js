// Shared signal engine (browser + server). Same maths as the Pine script.
(function(g){
function ma(src,n,a){const o=Array(src.length).fill(NaN),s=src.findIndex(x=>!isNaN(x));if(s<0)return o;let p=NaN;
 for(let i=s;i<src.length;i++){if(i-s<n-1)continue;if(i-s===n-1){let t=0;for(let j=s;j<=i;j++)t+=src[j];p=t/n}else p=p+a*(src[i]-p);o[i]=p}return o}
const ema=(s,n)=>ma(s,n,2/(n+1)),rma=(s,n)=>ma(s,n,1/n);
const sma=(s,n)=>s.map((_,i)=>{if(i<n-1)return NaN;let t=0;for(let j=i-n+1;j<=i;j++)t+=s[j];return t/n});
const b=x=>x?1:0;
function analyze(B,c){
 const N=B.t.length,{h,l,c:cl,v}=B,e9=ema(cl,9),e21=ema(cl,21),vw=[];let day="",pv=0,vv=0;
 for(let i=0;i<N;i++){const d=new Date((B.t[i]+19800)*1000).toISOString().slice(0,10);if(d!==day){day=d;pv=0;vv=0}
  const p=(h[i]+l[i]+cl[i])/3;pv+=p*v[i];vv+=v[i];vw.push(vv>0?pv/vv:p)}
 const up=cl.map((x,i)=>i?Math.max(x-cl[i-1],0):NaN),dn=cl.map((x,i)=>i?Math.max(cl[i-1]-x,0):NaN),ru=rma(up,14),rd=rma(dn,14);
 const rsi=ru.map((u,i)=>rd[i]===0?100:100-100/(1+u/rd[i]));
 const e12=ema(cl,12),e26=ema(cl,26),ml=e12.map((x,i)=>x-e26[i]),sg=ema(ml,9),hist=ml.map((x,i)=>x-sg[i]);
 const tr=cl.map((_,i)=>i?Math.max(h[i]-l[i],Math.abs(h[i]-cl[i-1]),Math.abs(l[i]-cl[i-1])):h[i]-l[i]);
 const atr=rma(tr,14),atr10=rma(tr,10),trD=tr.map((x,i)=>i?x:NaN),trR=rma(trD,14);
 const pdm=h.map((x,i)=>{if(!i)return NaN;const u=x-h[i-1],d=l[i-1]-l[i];return u>d&&u>0?u:0});
 const mdm=h.map((x,i)=>{if(!i)return NaN;const u=x-h[i-1],d=l[i-1]-l[i];return d>u&&d>0?d:0});
 const rp=rma(pdm,14),rm=rma(mdm,14),dx=rp.map((x,i)=>{const P=100*x/trR[i],M=100*rm[i]/trR[i];return Math.abs(P-M)/((P+M)||1)*100}),adx=rma(dx,14);
 const dir=Array(N).fill(1),st=Array(N).fill(NaN);let pu=NaN,pl=NaN;
 for(let i=0;i<N;i++){const a=atr10[i];if(isNaN(a))continue;const m=(h[i]+l[i])/2;let u=m+3*a,lo=m-3*a;
  if(!isNaN(pl)){lo=(lo>pl||cl[i-1]<pl)?lo:pl;u=(u<pu||cl[i-1]>pu)?u:pu;dir[i]=st[i-1]===pu?(cl[i]>u?-1:1):(cl[i]<lo?1:-1)}
  st[i]=dir[i]===-1?lo:u;pu=u;pl=lo}
 const ob=[];cl.forEach((x,i)=>ob.push((i?ob[i-1]+Math.sign(x-cl[i-1])*v[i]:0)));const obE=ema(ob,20),vm=sma(v,20);
 const bull=[],bear=[],info=[];
 for(let i=0;i<N;i++){
  if([e21[i],rsi[i],hist[i],adx[i],atr[i],st[i]].some(isNaN)){bull.push(false);bear.push(false);info.push(null);continue}
  const sb=dir[i]<0?1:-1,hv=vm[i]>0,rv=hv?v[i]/vm[i]:1,hp=isNaN(hist[i-1])?0:hist[i-1],ob1=ob[i]>obE[i];
  const s1B=(b(e9[i]>e21[i])+b(cl[i]>vw[i])+b(sb==1))/3,s1S=(b(e9[i]<e21[i])+b(cl[i]<vw[i])+b(sb==-1))/3;
  const s2B=(b(hist[i]>0)+b(hist[i]>hp)+b(rsi[i]>55))/3,s2S=(b(hist[i]<0)+b(hist[i]<hp)+b(rsi[i]<45))/3;
  const s3B=hv?(b(rv>=1)+b(ob1)+b(cl[i]>B.o[i]))/3:0,s3S=hv?(b(rv>=1)+b(!ob1)+b(cl[i]<B.o[i]))/3:0;
  const nA=hv?3:2,rq=Math.min(c.agree,nA),bp=(s1B+s2B+s3B)/nA*100,sp=(s1S+s2S+s3S)/nA*100;
  const aB=b(s1B>=.6)+b(s2B>=.6)+b(hv&&s3B>=.6),aS=b(s1S>=.6)+b(s2S>=.6)+b(hv&&s3S>=.6),ok=!c.adx||adx[i]>=18,m=c.minPct-.01;
  bull.push(bp>=m&&bp>sp&&aB>=rq&&ok);bear.push(sp>=m&&sp>bp&&aS>=rq&&ok);
  info.push({bp,sp,aB,aS,nA})}
 const sigs=[];
 for(let i=1;i<N;i++){const nc=bull[i]&&!bull[i-1],np=bear[i]&&!bear[i-1];if(!nc&&!np)continue;
  const d=nc?1:-1,r=c.slAtr*atr[i];sigs.push({i,t:B.t[i],d,pct:Math.round(nc?info[i].bp:info[i].sp),px:cl[i],sl:cl[i]-d*r,tg:cl[i]+d*c.rr*r})}
 const L=info[N-1],lean=L?(L.bp>=L.sp?{d:1,p:L.bp,a:L.aB}:{d:-1,p:L.sp,a:L.aS}):null;
 return{sigs,now:L&&{...lean,nA:L.nA},N}}


g.analyze=analyze;
})(typeof module!=='undefined'?module.exports:window);
