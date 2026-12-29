import sharp from 'sharp';
// sheet.mjs out cols cellw files...
const [,,out,cols,cw,...f]=process.argv,C=+cols,W=+cw;
const im=await Promise.all(f.map(async x=>{const b=await sharp(x).resize({width:W,height:Math.round(W*.5625),fit:'contain',background:'#222'}).toBuffer();return b}));
const H=Math.round(W*.5625),R=Math.ceil(f.length/C);
await sharp({create:{width:C*W,height:R*H,channels:3,background:'#000'}}).composite(im.map((input,i)=>({input,left:(i%C)*W,top:Math.floor(i/C)*H}))).jpeg({quality:86}).toFile(out);
