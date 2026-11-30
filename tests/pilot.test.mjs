import test from 'node:test';
import assert from 'node:assert/strict';
import {createServer} from '../server.mjs';
import {locateLabel} from '../src/engine/screen-labels.mjs';

const tsv = 'level\tpage_num\tblock_num\tpar_num\tline_num\tword_num\tleft\ttop\twidth\theight\tconf\ttext\n1\t1\t0\t0\t0\t0\t0\t0\t100\t100\t-1\t\n';
const word=(label,n)=>[5,1,1,1,1,n,n*10,5,8,10,98,label].join('\t')+'\n';
test('local labels require unique visible wording and pause on sensitive text',()=>{
  const content=tsv+word('Match',1)+word('case',2);
  assert.equal(locateLabel(content,'Find “Match case”').label,'Match case');
  assert.equal(locateLabel(content,'Export').state,'unknown');
  assert.equal(locateLabel(content+word('Match',3),'Match').state,'unknown');
  assert.equal(locateLabel(content+word('Password',3),'Match case').state,'sensitive');
});

test('point lookup distinguishes repeated labels by position and abstains in empty space',()=>{
  const screen=tsv+word('Export',1)+word('Export',5);
  const result=locateLabel(screen,'',{x:.52,y:.08});
  assert.equal(result.state,'target');
  assert.equal(result.box.x,.5);
  assert.equal(locateLabel(screen,'',{x:.8,y:.8}).state,'unknown');
  assert.equal(locateLabel(screen+word('Password',6),'',{x:.52,y:.08}).state,'sensitive');
});

test('Groq receives a JPEG only for an active screen check and text only for conversation',async t=>{
  const calls=[];
  const server=createServer({env:{GROQ_API_KEY:'gsk_test',SOLLY_GROQ_MODEL:'test-model'},fetchImpl:async(url,request)=>{
    assert.equal(url,'https://api.groq.com/openai/v1/chat/completions');
    assert.equal(request.headers.Authorization,'Bearer gsk_test');
    const body=JSON.parse(request.body);calls.push(body);
    const answer=Array.isArray(body.messages.at(-1).content)
      ? {state:'target',confidence:.96,label:'File',observation:'Open File.',box:{x:.1,y:.1,w:.1,h:.1}}
      : {answer:'Open File.',action:'hint',confidence:.9};
    return Response.json({choices:[{message:{content:JSON.stringify(answer)}}]});
  }});
  await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
  t.after(()=>{server.closeAllConnections();return new Promise(ok=>server.close(ok))});
  const base='http://127.0.0.1:'+server.address().port;
  const post=(path,data)=>fetch(base+path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});
  const {session_id}=await (await post('/api/v1/sessions',{mode:'live',consent_version:'solly-screen-consent-v1'})).json();
  const check={engine:'groq',step:'custom',frame:'data:image/jpeg;base64,/9j/2Q==',expectedText:'Save this',session_id};
  assert.equal((await post('/api/v1/vision',check)).status,409);
  await post('/api/v1/sessions/'+session_id+'/activate',{});
  assert.equal((await (await post('/api/v1/vision',check)).json()).label,'File');
  assert.equal(calls[0].model,'test-model');
  assert.equal(calls[0].messages.at(-1).content[1].image_url.url,check.frame);
  const reply=await (await post('/api/coach',{provider:'groq',question:'Where is File?'})).json();
  assert.equal(reply.provider,'groq');assert.equal(typeof calls[1].messages.at(-1).content,'string');
  await post('/api/v1/sessions/'+session_id+'/stop',{});
  assert.equal((await post('/api/v1/vision',check)).status,409);
  assert.equal(calls.length,2);
});
