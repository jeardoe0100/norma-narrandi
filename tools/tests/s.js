const fs=require('fs'),R='/home/claude/norma-narrandi/';global.Engine=require(R+'engine.js');const w={};new Function('window',fs.readFileSync(R+'genres.js','utf8'))(w);
const j=f=>JSON.parse(fs.readFileSync(R+f+'.json'));global.cat=j('books').map((r,i)=>Engine.row(r,w.GENRES,i)).concat(j('more').map(r=>Engine.row(r,w.GENRES,-1)));
