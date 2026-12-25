import {readFileSync,writeFileSync,mkdirSync,copyFileSync,lstatSync} from 'node:fs';
import {createHash} from 'node:crypto';
const apiKey=process.env.FIREBASE_WEB_API_KEY;
if(!/^AIza[A-Za-z0-9_-]{35}$/.test(apiKey||''))throw Error('Missing Firebase web configuration');
const config={apiKey,appId:'1:853498380648:web:5487a4221dbe624dcf96dd',projectId:'word-hunt-trainer',authDomain:'word-hunt-trainer.firebaseapp.com'};
const assets=['index.html','app.js','engine.js','core.js','puzzles.js','cloud.js','style.css','app.webmanifest','guandan-rl-LICENSE.txt','ridges.svg','aces.svg',...[32,180,192,512].map(n=>'dragon-'+n+'.png')];
mkdirSync('dist');
writeFileSync('dist/config.js','window.guandanConfig='+JSON.stringify(config)+';');
const hash=createHash('sha256').update(readFileSync('dist/config.js'));
for(const f of assets) {
  if (!lstatSync(f).isFile()) throw Error('Invalid asset');
  copyFileSync(f,'dist/'+f);
  hash.update(readFileSync(f));
}
const sw=readFileSync('sw.js','utf8');
if(!sw.includes('__RELEASE__')) throw Error('Missing cache version marker');
writeFileSync('dist/sw.js',sw.replace('__RELEASE__',hash.update(sw).digest('hex').slice(0,16)));
