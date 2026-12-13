// envelope peak phase per beat: beats at 0.25 + k*0.857 - lead (s) in the kept file
const fs=require('fs');const [f,leadS]=process.argv.slice(2);const lead=+leadS;
const b=fs.readFileSync(f);const rate=b.readUInt32LE(24);const n=(b.length-44)/4;
const fr=Math.floor(0.02*rate);const m=Math.floor(n/fr);const env=new Float64Array(m);
for(let k=0;k<m;k++){let s=0;for(let j=k*fr;j<(k+1)*fr;j++){const l=b.readInt16LE(44+4*j)/32767,r=b.readInt16LE(46+4*j)/32767;s+=0.5*(l*l+r*r);}env[k]=s/fr;}
const P=0.857;const out=[];let mins=[],maxs=[];
for(let k=0;;k++){const t0=0.25+k*P-lead;if(t0<0)continue;if(t0+P>n/rate)break;const a=Math.floor(t0/0.02),z=Math.floor((t0+P)/0.02);let best=a,mn=Infinity,mx=0;for(let i=a;i<z;i++){if(env[i]>env[best])best=i;mn=Math.min(mn,env[i]);mx=Math.max(mx,env[i]);}out.push(Math.round(((best+0.5)*0.02-t0)*1000));mins.push(mn);maxs.push(mx);}
const db=x=>10*Math.log10(x);const avg=a=>a.reduce((p,c)=>p+c,0)/a.length;
console.log(f.split('/').pop(),'peak ms after S1:',out.join(','),'| swell (max-min 20ms) dB',(db(avg(maxs))-db(avg(mins))).toFixed(1),'| peak relREF',(db(avg(maxs))+33).toFixed(1),'| trough relREF',(db(avg(mins))+33).toFixed(1));
