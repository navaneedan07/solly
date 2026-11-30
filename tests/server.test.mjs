import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from '../server.mjs';

const jpeg='data:image/jpeg;base64,/9j/2Q==';
const box={x:.08,y:.22,w:.1,h:.06};
async function liveSession(base) {
  const response = await fetch(base+'/api/v1/sessions',{method:'POST',headers:{'Content-Type':'application/json'},
    body:JSON.stringify({mode:'live',consent_version:'solly-screen-consent-v1'})});
  const {session_id}=await response.json();
  assert.ok(session_id);
  assert.ok((await fetch(base+'/api/v1/sessions/'+session_id+'/activate',{method:'POST'})).ok);
  return session_id;
}
async function app(t,{env={},result={state:'target',confidence:.94,box,label:'Text',observation:''},providerStatus=200}={}) {
  const calls=[];
  const server=createServer({env,fetchImpl:async(url,request)=>{
    calls.push({url,request});
    return Response.json({output:[{type:'message',content:[{type:'output_text',text:JSON.stringify(result)}]}]},
      {status:providerStatus});
  }});
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  t.after(()=>new Promise(resolve=>{server.close(resolve);server.closeAllConnections();}));
  const base='http://127.0.0.1:'+server.address().port;
  const session_id=await liveSession(base);
  return {calls,get:path=>fetch(base+path),check:(data={},headers={})=>fetch(base+'/api/vision',{
    method:'POST',headers:{'Content-Type':'application/json',...headers},
    body:JSON.stringify({session_id,step:'text',frame:jpeg,...data})
  })};
}
test('starts with no key, serves the app, and keeps files outside public private',async t=>{
  const a=await app(t);
  assert.equal((await (await a.get('/api/status')).json()).visionConfigured,false);
  assert.match(await (await a.get('/')).text(),/Solly/);
  assert.equal((await a.get('/.env.example')).status,404);
  assert.equal((await a.get('/server.mjs')).status,404);
  assert.equal((await a.check()).status,503);
  assert.equal((await a.check({session_id:null})).status,409);
  assert.equal(a.calls.length,0);
});
test('validates step, media type and origin before calling a provider',async t=>{
  const a=await app(t,{env:{OPENAI_API_KEY:'test-key'}});
  for (const bad of [{step:'constructor'},{step:'missing'},{frame:'file:///invalid'},{expectedText:{}}])
    assert.equal((await a.check(bad)).status,400);
  assert.equal((await a.check({}, {Origin:'https://different-site.example'})).status,403);
  assert.equal(a.calls.length,0);
});
test('forwards transient key and expected copy with storage disabled, sanitizes model output',async t=>{
  const a=await app(t);
  const r=await a.check({step:'headingText',expectedText:'Diwali Sale'},{Authorization:'Bearer example-byok'});
  assert.equal(r.status,200);
  assert.deepEqual(await r.json(),{state:'target',box,label:'Text',observation:''});
  const {url,request}=a.calls[0];
  assert.equal(url,'https://api.openai.com/v1/responses');
  assert.equal(request.headers.Authorization,'Bearer example-byok');
  const body=JSON.parse(request.body);
  assert.equal(body.store,false);
  assert.equal(JSON.parse(body.input[0].content[0].text).expectedText,'Diwali Sale');
  assert.equal(body.input[0].content[1].image_url,jpeg);
  assert.equal((await a.check()).status,503);
});
test('uncertain completion never advances a step or yields a highlight',async t=>{
  const a=await app(t,{env:{OPENAI_API_KEY:'test'},result:{state:'complete',confidence:.44,box,label:'Share'}});
  const result=await (await a.check()).json();
  assert.equal(result.state,'unknown');
  assert.equal(result.box,null);
});
test('preserves a sensitive-screen signal even at low confidence',async t=>{
  const a=await app(t,{env:{OPENAI_API_KEY:'test'},result:{state:'sensitive',confidence:.53,box,label:''}});
  const result=await (await a.check()).json();
  assert.equal(result.state,'sensitive');assert.equal(result.box,null);
});
test('rejects off-screen boxes and prevents size or colour completion before baseline',async t=>{
  const a=await app(t,{env:{OPENAI_API_KEY:'test'},result:{state:'target',confidence:.95,
    box:{x:.9,w:.7,y:0,h:.1},label:'Text'}});
  assert.equal((await (await a.check()).json()).box,null);
  const b=await app(t,{env:{OPENAI_API_KEY:'test'},result:{state:'complete',confidence:1,box:null,observation:'42 pt'}});
  const initial=await (await b.check({step:'size'})).json();
  assert.equal(initial.state,'unknown');assert.equal(initial.observation,'42 pt');
  assert.equal((await (await b.check({step:'size',baseline:'28 pt'})).json()).state,'complete');
});
test('provider quota errors surface without exposing provider text or keys',async t=>{
  const a=await app(t,{env:{OPENAI_API_KEY:'secret-for-test'},providerStatus:429});
  const r=await a.check();
  assert.equal(r.status,429);
  assert.doesNotMatch(await r.text(),/secret-for-test/);
});
test('supports CRM, Video Editor, and universal custom software steps in /api/vision',async t=>{
  const a=await app(t,{env:{OPENAI_API_KEY:'test'},result:{state:'target',confidence:.93,box,label:'Blade tool',observation:'Click the Blade tool on the timeline toolbar.'}});
  for (const [step, expectedText] of [['blade',''],['customers',''],['custom','Cut this clip in Premiere']]) {
    const r=await a.check({step,expectedText});
    assert.equal(r.status,200);
    const body=await r.json();
    assert.equal(body.state,'target');
    assert.equal(body.observation,'Click the Blade tool on the timeline toolbar.');
  }
});
test('answers open-ended software questions via /api/coach when a key is present and returns 503 without one',async t=>{
  const noKey=await app(t);
  const r503=await fetch('http://127.0.0.1:'+(await noKey.get('/api/status').then(r=>new URL(r.url).port))+'/api/coach',{
    method:'POST',headers:{'Content-Type':'application/json'},
    body:JSON.stringify({question:'How do I make a pivot table?',workflow:'any',language:'en'})
  });
  assert.equal(r503.status,503);
  const withKey=await app(t,{env:{OPENAI_API_KEY:'test'},result:'Click Insert, then PivotTable.'});
  const port=new URL((await withKey.get('/api/status')).url).port;
  const r200=await fetch(`http://127.0.0.1:${port}/api/coach`,{
    method:'POST',headers:{'Content-Type':'application/json'},
    body:JSON.stringify({question:'How do I make a pivot table?',workflow:'any',language:'en'})
  });
  assert.equal(r200.status,200);
  const data=await r200.json();
  assert.match(data.answer,/PivotTable/);
});
test('routes Gemini AIza keys with multi-turn conversation history on /api/coach',async t=>{
  const calls=[];
  const server=createServer({env:{},fetchImpl:async(url,request)=>{
    calls.push({url,request});
    return Response.json({candidates:[{content:{parts:[{text:'Use a warm marigold contrast on dark purple — looks super festive!'}]}}]},{status:200});
  }});
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  t.after(()=>new Promise(resolve=>{server.close(resolve);server.closeAllConnections();}));
  const port=server.address().port;
  const r=await fetch(`http://127.0.0.1:${port}/api/coach`,{
    method:'POST',
    headers:{'Content-Type':'application/json',Authorization:'Bearer AIzaSyTestKey123'},
    body:JSON.stringify({
      question:'Which colour looks best on this poster?',
      workflow:'canva', step:'color', language:'tanglish',
      history:[{role:'user',text:'Hi Solly'},{role:'assistant',text:'Hey! Ready to help.'}]
    })
  });
  assert.equal(r.status,200);
  const data=await r.json();
  assert.equal(data.provider,'gemini');
  assert.match(data.answer,/marigold/i);
  assert.match(calls[0].url,/generativelanguage\.googleapis\.com/);
  const sent=JSON.parse(calls[0].request.body);
  assert.equal(sent.contents.length,3);
});
test('routes Gemini AIza keys for live screen vision on /api/vision',async t=>{
  const calls=[];
  const server=createServer({env:{},fetchImpl:async(url,request)=>{
    calls.push({url,request});
    return Response.json({candidates:[{content:{parts:[{text:JSON.stringify({state:'target',confidence:.95,box,label:'Sticky note',observation:'Click the Sticky note icon on the left toolbar in Miro.'})}]}}]},{status:200});
  }});
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  t.after(()=>new Promise(resolve=>{server.close(resolve);server.closeAllConnections();}));
  const port=server.address().port;
  const r=await fetch(`http://127.0.0.1:${port}/api/vision`,{
    method:'POST',
    headers:{'Content-Type':'application/json',Authorization:'Bearer AIzaSyVisionTestKey'},
    body:JSON.stringify({session_id:await liveSession('http://127.0.0.1:'+port),step:'custom',expectedText:'Add a sticky note in Miro',frame:jpeg,language:'en'})
  });
  assert.equal(r.status,200);
  const data=await r.json();
  assert.equal(data.state,'target');
  assert.equal(data.label,'Sticky note');
  assert.match(data.observation,/Miro/i);
  assert.match(calls[0].url,/generativelanguage\.googleapis\.com/);
});
test('handles Gemini markdown-fenced JSON and width/height box aliases cleanly',async t=>{
  const server=createServer({env:{},fetchImpl:async()=>{
    return Response.json({candidates:[{content:{parts:[{text:'```json\n{"state":"ready","confidence":0.91,"box":{"x":0.1,"y":0.2,"width":0.15,"height":0.08},"label":"Sticky Note","observation":"Click the Sticky Note icon on the left."}\n```'}]}}]},{status:200});
  }});
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  t.after(()=>new Promise(resolve=>{server.close(resolve);server.closeAllConnections();}));
  const port=server.address().port;
  const r=await fetch(`http://127.0.0.1:${port}/api/vision`,{
    method:'POST',
    headers:{'Content-Type':'application/json',Authorization:'Bearer AIzaSyVisionEdgeTest'},
    body:JSON.stringify({session_id:await liveSession('http://127.0.0.1:'+port),step:'custom',expectedText:'Add sticky note',frame:jpeg,language:'en'})
  });
  assert.equal(r.status,200);
  const data=await r.json();
  assert.equal(data.state,'target');
  assert.deepEqual(data.box,{x:0.1,y:0.2,w:0.15,h:0.08});
});
test('learns tutorial context from a YouTube URL via /api/learn-youtube',async t=>{
  const server=createServer({env:{},captionReader:async()=>[{seconds:42,text:'Drag a connector from the shape handle.'}],fetchImpl:async()=>{
    return Response.json({title:'Miro Flowchart & C4 Diagram Tutorial for Beginners',author_name:'DesignAcademy'},{status:200});
  }});
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  t.after(()=>new Promise(resolve=>{server.close(resolve);server.closeAllConnections();}));
  const port=server.address().port;
  const bad=await fetch(`http://127.0.0.1:${port}/api/learn-youtube`,{
    method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({url:'https://example.com/not-yt'})
  });
  assert.equal(bad.status,400);
  const ok=await fetch(`http://127.0.0.1:${port}/api/learn-youtube`,{
    method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({url:'https://www.youtube.com/watch?v=az7lowfa5kM'})
  });
  assert.equal(ok.status,200);
  const data=await ok.json();
  assert.equal(data.app,'Miro');
  assert.match(data.summary,/Drag a connector/);
  assert.equal(data.passages[0].seconds,42);
});
test('returns structured dynamic LLM actions (switch_lang, creative) and supports local Ollama',async t=>{
  const calls=[];
  const server=createServer({env:{OLLAMA_MODEL:'llama3.2'},fetchImpl:async(url,request)=>{
    calls.push({url,request});
    return Response.json({message:{content:JSON.stringify({answer:'Sure, switching to Tanglish! Creative mode ON.',action:'switch_lang',language:'tanglish'})}},{status:200});
  }});
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  t.after(()=>new Promise(resolve=>{server.close(resolve);server.closeAllConnections();}));
  const port=server.address().port;
  const status=await (await fetch(`http://127.0.0.1:${port}/api/status`)).json();
  assert.equal(status.coachConfigured,true);
  const r=await fetch(`http://127.0.0.1:${port}/api/coach`,{
    method:'POST',headers:{'Content-Type':'application/json'},
    body:JSON.stringify({question:'talk to me in tanglish please',workflow:'canva',language:'en'})
  });
  assert.equal(r.status,200);
  const data=await r.json();
  assert.equal(data.provider,'ollama');
  assert.equal(data.action,'switch_lang');
  assert.equal(data.language,'tanglish');
  assert.match(calls[0].url,/127\.0\.0\.1:11434\/api\/chat/);
});
