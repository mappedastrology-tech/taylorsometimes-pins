// Renders Taylor, Sometimes pins to 1000x1500 PNGs.
// Usage: node tools/render.js pins.json   (array of pin objects with id, style, photoId, head, sub, bullets, note, kicker, pos)
const fs=require('fs'),path=require('path');// Falls back to the npm-hosted Chromium when Playwright's own download is blocked.
const launch=async()=>{try{return await require('playwright').chromium.launch()}catch(e){const c=require('@sparticuz/chromium').default||require('@sparticuz/chromium');return require('playwright-core').chromium.launch({executablePath:await c.executablePath(),args:c.args,headless:true})}};const {pzArt}=require('./pzart.js');
const root=path.resolve(__dirname,'..');// photos/positions.json keeps each photo's crop position, used when a pin has no pos of its own.
const POS=(()=>{try{return JSON.parse(fs.readFileSync(path.join(root,'photos','positions.json'),'utf8'))}catch(e){return{}}})();const F=n=>'file://'+path.join(__dirname,'fonts',n+'.woff2');
const face=(fam,file,w,st='normal')=>`@font-face{font-family:'${fam}';font-weight:${w};font-style:${st};src:url(${F(file)})}`;
const fonts=[face('Gloock','gloock-latin-400-normal',400),face('Bodoni Moda','bodoni-moda-latin-400-normal',400),face('Bodoni Moda','bodoni-moda-latin-400-italic',400,'italic'),
face('Inter Tight','inter-tight-latin-600-normal',600),face('Inter Tight','inter-tight-latin-700-normal',700),face('Inter Tight','inter-tight-latin-800-normal',800),
face('Playfair Display','playfair-display-latin-700-normal',700),face('Playfair Display','playfair-display-latin-600-italic',600,'italic'),
face('Caveat','caveat-latin-600-normal',600),face('Caveat','caveat-latin-700-normal',700),face('Pacifico','pacifico-latin-400-normal',400)].join('');
const css=fs.readFileSync(path.join(__dirname,'pzart.css'),'utf8');
(async()=>{const pins=JSON.parse(fs.readFileSync(process.argv[2],'utf8'));const b=await launch();const pg=await b.newPage({viewport:{width:1000,height:1500}});const out=[];
 for(const q of pins){const p={...q,pos:q.pos||POS[q.photoId]};const photo='file://'+path.join(root,'photos',p.photoId+'.jpg');if(!fs.existsSync(photo.slice(7))){console.error('no photo',p.id,p.photoId);continue}
  const tmp=path.join(root,'.render.html');fs.writeFileSync(tmp,`<html><head><style>${fonts}body{margin:0}${css}</style></head><body><div class="pzart">${pzArt({...p,photo})}</div></body></html>`);await pg.goto('file://'+tmp,{waitUntil:'load'});
  await pg.evaluate(()=>document.fonts.ready);await pg.waitForTimeout(150);const f=path.join(root,'pins',p.id+'.png');await pg.screenshot({path:f,clip:{x:0,y:0,width:1000,height:1500}});out.push(f)}
 await b.close();console.log(JSON.stringify(out))})();
