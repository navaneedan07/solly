import {spawn} from 'node:child_process';
import {containsSensitiveText} from '../../public/capture/privacy-gateway.js';

const clean = text => text.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
export function locateLabel(tsv, request, point=null) {
  const rows = tsv.trim().split(/\r?\n/).slice(1).map(line=>line.split('\t'));
  const page = rows.find(r=>r[0]==='1');
  const neutral = {state:'unknown',box:null,label:'',observation:''};
  if (!page || !(+page[8]>0 && +page[9]>0)) return neutral;
  const words = rows.filter(r=>r[0]==='5' && r[11]?.trim());
  if (containsSensitiveText(words.map(r=>r[11]).join(' '))) return {...neutral,state:'sensitive'};
  if(point){
    const x=point.x*page[8],y=point.y*page[9];
    const hits=words.filter(w=>+w[10]>=60 && x>=+w[6] && x<=+w[6]+ +w[8] && y>=+w[7] && y<=+w[7]+ +w[9]);
    if(hits.length!==1)return neutral;
    const w=hits[0];return {state:'target',label:w[11],box:{x:w[6]/page[8],y:w[7]/page[9],w:w[8]/page[8],h:w[9]/page[9]},observation:''};
  }
  const quoted = request.match(/["“]([^"”]+)["”]/u);
  const target = clean(quoted?.[1] || request.replace(/^(?:please\s+)?(?:click(?: on)?|locate|find|open|select|choose|show me|press)\s+(?:the\s+)?/i,'').replace(/\s+(button|menu|tab)$/i,''));
  if (!target) return neutral;
  const matches=[];
  for(let i=0;i<words.length;i++){
    if(!clean(words[i][11]))continue;
    const label=[];
    for(let j=i;j<Math.min(i+12,words.length);j++){
      const w=words[j];
      if(w.slice(1,5).join('/')!==words[i].slice(1,5).join('/') || +w[10]<60)break;
      label.push(w[11]);
      const candidate=clean(label.join(' '));
      if(candidate===target){
        const group=words.slice(i,j+1);
        const x=Math.min(...group.map(v=>+v[6])), y=Math.min(...group.map(v=>+v[7]));
        const right=Math.max(...group.map(v=>+v[6]+ +v[8])), bottom=Math.max(...group.map(v=>+v[7]+ +v[9]));
        matches.push({state:'target',box:{x:x/page[8],y:y/page[9],w:(right-x)/page[8],h:(bottom-y)/page[9]},label:label.join(' '),observation:''});break;
      }
      if(!target.startsWith(candidate))break;
    }
  }
  return matches.length===1?matches[0]:neutral;
}

// stdin/stdout keep the shared image and recognized words off disk.
export async function readLabels(bytes,signal) {
  return new Promise((resolve,reject)=>{
    const child=spawn('tesseract',['stdin','stdout','-l','eng','--psm','11','tsv'],{
      windowsHide:true,stdio:['pipe','pipe','ignore'],signal,
      env:{...process.env,OMP_THREAD_LIMIT:'1'},
    });
    let output='',tooLarge=false;
    child.stdout.setEncoding('utf8');
    child.stdout.on('data',chunk=>{
      if(tooLarge)return;
      output+=chunk;
      if(output.length>512000){tooLarge=true;child.kill();}
    });
    child.once('error',reject);
    child.once('close',code=>code===0 && !tooLarge?resolve(output):reject(new Error('Local screen reading failed.')));
    child.stdin.on('error',()=>{});
    child.stdin.end(bytes);
  });
}

