const fs=require('fs');
for (const f of process.argv.slice(2)){const b=fs.readFileSync(f);const rate=b.readUInt32LE(24);const n=(b.length-44)/4;const L=new Float64Array(n);for(let i=0;i<n;i++)L[i]=b.readInt16LE(44+4*i)/32767;
// waveform correlation of L at lag 4.0 s (resampled at 24k: noise table 4 s at rate 1)
const out=[];for(const lagS of [1,2,3.9,4.0,4.1]){const lag=Math.round(lagS*rate);let s=0,a=0,c=0;for(let i=0;i+lag<n;i++){s+=L[i]*L[i+lag];a+=L[i]*L[i];c+=L[i+lag]*L[i+lag];}out.push(lagS+':'+(s/Math.sqrt(a*c)).toFixed(2));}
console.log(f.split('/').pop(),out.join(' '));}
