import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
import {mkdtemp, readFile, readdir, rm, stat} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';

const run=promisify(execFile);
export async function publicCaptions(url,signal) {
  const dir=await mkdtemp(join(tmpdir(),'solly-caption-'));
  try {
    for(const languages of ['en-orig','en,ta,hi']){
    try{await run('yt-dlp',['--ignore-config','--no-playlist','--skip-download','--no-cache-dir',
      '--no-warnings','--no-progress','--no-part','--socket-timeout','6','--retries','0',
      '--write-subs','--write-auto-subs','--sub-format','json3','--sub-langs',languages,
      '-o',join(dir,'captions.%(ext)s'),'--',url],{signal,timeout:25000,maxBuffer:262144,windowsHide:true});}catch(error){if(signal.aborted)throw error;}
    for(const lang of ['en','en-orig','ta','hi']){
      const file='captions.'+lang+'.json3';
      if(!(await readdir(dir)).includes(file))continue;
      const path=join(dir,file);
      if((await stat(path)).size>4_000_000)continue;
      const raw=JSON.parse(await readFile(path,'utf8'));
      const lines=(raw.events || []).map(e=>({seconds:Math.floor(e.tStartMs/1000),text:(e.segs || []).map(s=>s.utf8 || '').join('').trim()})).filter(e=>e.text);
      if(lines.length)return lines;
    }
    }
    return [];
  }finally{await rm(dir,{recursive:true,force:true});}
}
