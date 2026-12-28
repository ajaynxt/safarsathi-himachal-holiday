import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
const root=path.resolve('public/images');
const optimized=path.join(root,'optimized');
const manifest={};let originalBytes=0, optimizedBytes=0;
async function walk(dir){for(const entry of await fs.readdir(dir,{withFileTypes:true})){const file=path.join(dir,entry.name);if(entry.isDirectory()){if(file!==optimized&&file!==path.join(root,'map'))await walk(file);continue;}if(!/\.(png|jpe?g|webp)$/i.test(entry.name))continue;
const rel=path.relative(root,file).split(path.sep).join('/');const variants=[];const widths=rel==='logo.png'?[160,320,640]:[320,480,640,960,1440,1920];const inputSize=(await fs.stat(file)).size;originalBytes+=inputSize;
for(const width of widths){const relative='images/optimized/'+rel+'-'+width+'.webp';const output=path.join('public',relative);await fs.mkdir(path.dirname(output),{recursive:true});const info=await sharp(file).rotate().resize({width,withoutEnlargement:true}).webp({quality:rel==='logo.png'?85:width>=960?64:68,effort:6,smartSubsample:true}).toFile(output);if(variants.some(v=>v.width===info.width)){await fs.unlink(output);break;}variants.push({src:'/'+relative,width:info.width});optimizedBytes+=info.size;if(info.width<width)break;}
manifest['images/'+rel]=variants;
if(rel!=='logo.png'){const tiny=await sharp(file).rotate().resize({width:20}).webp({quality:35}).toBuffer();variants[0].tiny='data:image/webp;base64,'+tiny.toString('base64');}}}
await fs.rm(optimized,{recursive:true,force:true});await walk(root);await fs.writeFile(path.join(optimized,'manifest.json'),JSON.stringify(manifest));console.log('Generated responsive WebP variants for '+Object.keys(manifest).length+' images. Original bytes: '+originalBytes+'; all variant bytes: '+optimizedBytes);
