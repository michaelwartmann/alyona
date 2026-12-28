// Compares every stress mark in learn/content.js with the dictionary. Run: node tools/check_stress.js
const fs=require('fs'),path=require('path'),d=path.join(__dirname,'..','learn');
global.window={};eval(fs.readFileSync(path.join(d,'stress.js'),'utf8'));
const pos=new Map();for(const k in window.STRESS_DATA)for(const w of window.STRESS_DATA[k].split(' '))pos.set(w,k.split(',').map(Number));
const V='аеёиоуыэюя';let bad=0,ok=0,unknown=new Set();
const src=fs.readFileSync(path.join(d,'content.js'),'utf8').replace(/^\/\/.*$/gm,'').replace(/const NAMES=[^;]*;/,'');
for(const w of src.match(/[А-Яа-яЁё]+/g)){
 const lo=w.toLowerCase();if([...lo].filter(c=>V.includes(c)).length<2||w===w.toUpperCase())continue;
 const caps=[...w].map((c,i)=>V.includes(c.toLowerCase())&&c!==c.toLowerCase()?i:-1).filter(i=>i>=0);
 if(caps.length!==1||/[^аеёиоуыэюяА-ЯЁа-я]/.test(w))continue;
 if(caps[0]===0&&/^[А-ЯЁ][а-яё]+$/.test(w)&&!(pos.get(lo)||[]).includes(0))continue; // just a sentence start
 const p=pos.get(lo);if(!p)unknown.add(w);else if(p.includes(caps[0]))ok++;else{bad++;console.log('WRONG?',w,'dictionary:',p.map(i=>lo.slice(0,i)+lo[i].toUpperCase()+lo.slice(i+1)).join(' or '))}
}
console.log(ok+' right, '+bad+' to check'+(unknown.size?', not in the dictionary: '+[...unknown].join(' '):''));process.exit(bad?1:0);
