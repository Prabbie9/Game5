global.window={};const fs=require('fs'),G=__dirname+'/../../game/';eval(fs.readFileSync(G+'dialogue.js','utf8'));const D=window.DIALOGUE;
const S={P:'PROLOGUE',H:'1. THE ORDER',R:'2. THE RIVER',V:'2. THE VILLAGE',A:'3. THE REUNION',T:'4. THE CHOICE',X:'4. AKI REFUSES',O:'ENDING: OBEY',E:'ENDING: ESCAPE',G:'ENDING: TOGETHER'};
let o='RECORDING SCRIPT\nSave each recording as its id, for example H01.mp3, in this folder.\n',c='';for(const l of D.lines){if(l.who==='CAPTION')continue;if(l.id[0]!==c){c=l.id[0];o+='\n'+S[c]+'\n';}o+=l.id.padEnd(6)+(D.speakers[l.who]||l.who).padEnd(15)+l.text+'\n';}
fs.mkdirSync(G+'voices',{recursive:true});fs.writeFileSync(G+'voices/recording script.txt',o);
