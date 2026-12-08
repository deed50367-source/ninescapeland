import { readFileSync } from 'node:fs';
const paths=JSON.parse(readFileSync('dist/cms-retired-routes.json','utf8'));
for(let i=0;i<paths.length;i+=4){
 await Promise.all(paths.slice(i,i+4).map(async path=>{
  const response=await fetch(`https://indoorplaygroundsolution.com${path}?cms-release=${process.env.GITHUB_SHA}`,{signal:AbortSignal.timeout(30000)});
  await response.arrayBuffer();
  if(response.status!==404)throw new Error(`Retired content must return HTTP 404: ${path}, got ${response.status}`);
 }));
}
console.log(`Retired content HTTP 404 verified: ${paths.length} paths`);
