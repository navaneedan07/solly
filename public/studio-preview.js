const controls={
  Insert:'Insert opens the tools for adding something to a sheet, such as a chart. Select the data you want to plot first.',
  Data:'Data is where you sort or filter the rows in a sheet. Select your table before applying a filter.',
  Format:'Format changes how selected cells look. For sales figures, select the cells and choose a currency number format.',
};
export function mountPreview(container,onExplain){
  container.innerHTML=`<div class="studio-demo">
    <div class="demo-caption"><i></i> Interactive example</div>
    <div class="sample-window">
      <div class="sample-title"><span class="sheet-icon" aria-hidden="true">▦</span> Monthly sales <span class="sample-file">Spreadsheet</span></div>
      <div class="sample-menu" aria-label="Example spreadsheet controls">
        <button type="button" aria-pressed="true">Insert</button><button type="button" aria-pressed="false">Data</button><button type="button" aria-pressed="false">Format</button>
      </div>
      <div class="sample-chart" role="img" aria-label="Sample monthly sales from January to June: 25, 40, 32, 54, 47 and 68 thousand rupees">
        <strong>Sales by month</strong><small>Revenue · ₹ thousands</small>
        <div class="chart-bars">${['Jan','Feb','Mar','Apr','May','Jun'].map((m,i)=>'<div><i style="--h:'+([25,40,32,54,47,68][i]/70*100)+'%"></i><span>'+m+'</span></div>').join('')}</div>
      </div>
    </div><p class="demo-hint">Select a menu in the example to ask Solly about it.</p>
  </div>`;
  container.querySelector('.sample-menu').onclick=e=>{
    const button=e.target.closest('button');if(!button)return;
    for(const item of container.querySelectorAll('.sample-menu button'))item.setAttribute('aria-pressed',String(item===button));
    onExplain(controls[button.textContent]);
  };
}
