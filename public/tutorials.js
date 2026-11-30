// Source notes accompany these public lessons. Imported captions take precedence.
export const starterLessons=[
  {videoId:'1odqpkfkDL8',title:'Figma · Auto layout',app:'Figma',passages:[
    {seconds:455,text:'When a button label changes length, set its parent auto-layout frame to Hug contents. The frame then grows around the label while preserving its padding.'},
    {seconds:709,text:'For padding inside a Figma button, select its auto-layout frame. Adjust padding in the Auto layout controls. The gap setting changes the distance between children.'},
    {seconds:956,text:'To change a row of items into a column in Figma, select the parent auto-layout frame and change the layout direction to vertical.'}
  ]},
  {videoId:'pSbgCoFqzpE',title:'Canva · Working with text',app:'Canva',passages:[
    {seconds:42,text:'To add a heading to a Canva poster, open Text on the editor sidebar and select a heading style. Type your wording into the new text box.'},
    {seconds:76,text:'To change the font of existing text in Canva, select that text box first. Use the font control in the editing toolbar.'}
  ]},
  {videoId:'34FBeC9mktE',title:'Blender Fundamentals · Object and Edit Mode',app:'Blender',passages:[
    {seconds:28,text:'Select the mesh, then press Tab for Edit Mode. Select vertices, edges or faces to reshape the mesh. Tab returns to Object Mode so you can move the whole object.'}
  ]},
  {videoId:'MfgzC06f7x0',title:'Excel · Create a PivotTable',app:'Excel',passages:[
    {seconds:0,text:'Select a cell in the source range and choose Insert, then PivotTable. Choose a worksheet location. Drag fields between the rows, columns and values areas to rearrange the report.'}
  ]},
  {videoId:'sxqdN2eD59Q',title:'Miro 101 · Create your first board',app:'Miro',passages:[
    {seconds:38,text:'For an AI-assisted brainstorming board, open Sidekicks if available and choose sticky notes. Describe the subject and the number of ideas you want.'},
    {seconds:72,text:'Select the brainstorm notes you want to summarize, then choose the document creation option in Miro AI. Specify the decisions and next actions the document should cover.'}
  ]}
];
export function groupPassages(lines) {
  const passages=[];
  let current;
  for(const line of lines){
    const text=String(line.text || '').replace(/\s+/g,' ').trim();
    for(const piece of text.match(/.{1,360}(?:\s|$)|.{1,360}/gu) || []){
      if(!current || line.seconds-current.seconds>=45 || current.text.length+piece.length>480){
        current={seconds:Number.isFinite(line.seconds)?Math.max(0,line.seconds):0,text:''};passages.push(current);
      }
      current.text=(current.text+' '+piece).trim();
    }
  }
  return passages;
}
const stop=new Set('how what which can with that into the for from does please help want make about this step should where next you your'.split(' '));
const words=text=>new Set((text.toLowerCase().match(/[\p{L}\p{N}]+/gu)||[]).filter(w=>w.length>1&&!stop.has(w)));
export function lookupLesson(query,library,app='') {
  const tokens=words(query), lower=query.toLowerCase();
  const candidates=[...library,...starterLessons.filter(x=>!library.some(y=>y.videoId===x.videoId))];
  const named=candidates.filter(l=>lower.includes(l.app.toLowerCase()) && l.app!=='General software');
  let best=null,score=0;
  for(const lesson of named.length?named:candidates){
    if(app && lesson.app.toLowerCase()!==app.toLowerCase() && !named.length)continue;
    for(const passage of lesson.passages){
      const terms=words(passage.text);
      const useful=[...tokens].filter(t=>terms.has(t) && !words(lesson.app).has(t));
      if(!useful.length)continue;
      const rank=useful.length+(lesson.app.toLowerCase()===app.toLowerCase()?0.5:0);
      if(rank>score){score=rank;best={...passage,title:lesson.title,url:'https://www.youtube.com/watch?v='+lesson.videoId+'&t='+passage.seconds+'s'};}
    }
  }
  return best;
}
