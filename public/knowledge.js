// Structured Software Playbook Knowledge Base (distilled from real-world tutorials across 12+ apps).
// Used directly for zero-key expert answers AND as RAG grounding context for live LLM / Vision coaching.

export const playbooks = [
  {
    app: 'Miro',
    tags: /\bmiro|sticky|whiteboard|flowchart|diagram|c4|mind ?map|frame|connector|arrow|board\b/i,
    topics: [
      {
        match: /sticky|note|post.?it/i,
        answer: 'In Miro, press N (or click the Sticky Note icon on the left toolbar), click anywhere on the board to drop a note, and start typing. Press Tab right after to add another note in a neat row.',
      },
      {
        match: /arrow|connect|line|flow|link/i,
        answer: 'In Miro, press L for the Connection Line tool (or hover over any shape and drag from the blue dot on its edge) to snap an arrow directly to another box.',
      },
      {
        match: /frame|export|pdf|png|slide|present/i,
        answer: 'In Miro, press F to draw a Frame around your diagram. To export, click the Frame title → three dots → Export as image or PDF, or click the Export icon next to the board name at top-left.',
      },
      {
        match: /shape|box|c4|architecture|diagram|mind ?map|template/i,
        answer: 'In Miro, press S for Shapes (or click + on the left toolbar → Templates / Diagramming) to pick C4 Architecture, Flowcharts, or Mind Maps. Double-click any shape to label it.',
      },
    ],
    summary: 'Miro shortcuts: N=Sticky Note, S=Shape, L=Connector arrow, T=Text, F=Frame, V=Select. Hover shapes and drag blue dots to connect flowcharts/C4 diagrams.',
  },
  {
    app: 'Canva',
    tags: /\bcanva|poster|flyer|thumbnail|instagram|brochure|template|background remov/i,
    topics: [
      {
        match: /background|remove bg|cutout|transparent/i,
        answer: 'In Canva, click your photo → Edit image (top toolbar) → BG Remover. On the free plan, you can instead use Frames in Elements to crop photos cleanly into circles or shapes.',
      },
      {
        match: /layer|behind|front|position|overlap/i,
        answer: 'In Canva, select any element → click Position on the top toolbar → open the Layers tab to drag items forward or backward cleanly.',
      },
      {
        match: /png|jpg|jpeg|quality|crisp/i,
        answer: 'PNG keeps text and edges razor-sharp without blurry JPG compression, which is why PNG looks much cleaner on Instagram and WhatsApp.',
      },
      {
        match: /resize|instagram|reel|story|size/i,
        answer: 'For Instagram posts use 1080×1350 (4:5 portrait) so it fills more of the phone screen; for Reels/Stories use 1080×1920. Always export as PNG for crisp text.',
      },
    ],
    summary: 'Canva shortcuts: T=Add Text, R=Rectangle, C=Circle, L=Line, Ctrl+Z=Undo. Use Text tab for headings, Position→Layers to arrange, Share→Download→PNG for crisp posters.',
  },
  {
    app: 'Figma',
    tags: /\bfigma|auto ?layout|component|prototype|wireframe|ui design|dev mode\b/i,
    topics: [
      {
        match: /auto ?layout|spacing|padding|responsive/i,
        answer: 'In Figma, select your elements and press Shift+A to wrap them in Auto Layout. Use the right sidebar to set horizontal/vertical direction, gap between items, and padding.',
      },
      {
        match: /component|variant|reusable|instance/i,
        answer: 'In Figma, select a button or card and press Ctrl+Alt+K (Cmd+Option+K on Mac) to turn it into a reusable Component. Editing the main component updates every copy automatically.',
      },
      {
        match: /frame|artboard|export|prototype/i,
        answer: 'In Figma, press F to create a Frame (pick Phone or Desktop presets on the right). Select a frame and scroll to the bottom of the right panel → Export → PNG or SVG.',
      },
    ],
    summary: 'Figma shortcuts: F=Frame, T=Text, R=Rectangle, Shift+A=Auto Layout, Ctrl+Alt+K=Component, V=Move. Right sidebar controls layout, fills, and Export.',
  },
  {
    app: 'DaVinci Resolve',
    tags: /\bdavinci|resolve|color ?grade|node|fairlight|deliver|ripple/i,
    topics: [
      {
        match: /cut|blade|razor|split|trim|delete/i,
        answer: 'In DaVinci Resolve Edit page, press B for the Blade tool and click the clip to split it. Press A to switch back to Selection, select the unwanted piece, and press Shift+Backspace to Ripple Delete without leaving a gap.',
      },
      {
        match: /color|colour|grade|lut|node/i,
        answer: 'In DaVinci Resolve, open the Color page at the bottom. Press Alt+S to add a new Serial Node — keep exposure/contrast in Node 1 and creative colour/LUTs in Node 2 using the Lift, Gamma, and Gain wheels.',
      },
      {
        match: /export|render|deliver|mp4|1080/i,
        answer: 'In DaVinci Resolve, click the Deliver page (rocket icon at bottom-right), pick H.264 Master or YouTube 1080p preset, choose Format MP4, click Add to Render Queue, then Render All.',
      },
    ],
    summary: 'DaVinci Resolve: Media → Edit → Color → Fairlight → Deliver. Shortcuts: B=Blade, A=Selection, Shift+Backspace=Ripple Delete, Alt+S=New Color Node, Deliver→MP4→Render All.',
  },
  {
    app: 'Premiere Pro',
    tags: /\bpremiere|lumetri|caption|subtitle|essential graphics|razor\b/i,
    topics: [
      {
        match: /cut|razor|blade|split|trim/i,
        answer: 'In Premiere Pro, press C for the Razor tool and click on the timeline to cut (or press Ctrl+K to split right at the playhead). Press V to return to the Selection tool.',
      },
      {
        match: /caption|subtitle|text|transcribe/i,
        answer: 'In Premiere Pro, open Window → Text → Transcript → Transcribe Sequence, then click Create Captions to auto-generate styled subtitles on your timeline.',
      },
      {
        match: /export|render|mp4|h\.?264/i,
        answer: 'In Premiere Pro, press Ctrl+M (Cmd+M on Mac) to open Export, choose Format: H.264, Preset: Match Source - High Bitrate (1080p MP4), pick your folder, and click Export.',
      },
    ],
    summary: 'Premiere Pro shortcuts: C=Razor, V=Selection, Ctrl+K=Add Edit at playhead, Ctrl+M=Export H.264 MP4, Lumetri Color for grading, Window→Text for auto captions.',
  },
  {
    app: 'Photoshop',
    tags: /\bphotoshop|psd|layer ?mask|brush|crop|retouch|lasso|magic wand\b/i,
    topics: [
      {
        match: /mask|hide|erase|background|remove/i,
        answer: 'In Photoshop, never erase pixels directly — select your layer and click the Add Layer Mask icon (rectangle with a circle) at bottom-right. Paint with Black (B) to hide and White to reveal.',
      },
      {
        match: /select|cutout|subject|object/i,
        answer: 'In Photoshop, press W for Quick Selection / Object Selection, then click Select Subject on the top options bar to cleanly isolate a person or product in one click.',
      },
      {
        match: /export|save|png|webp|jpg/i,
        answer: 'In Photoshop, press Ctrl+Alt+Shift+W (File → Export → Export As) to save a sharp PNG or WebP for web and social media, while keeping a .PSD copy with all your layers.',
      },
    ],
    summary: 'Photoshop shortcuts: V=Move, W=Quick Selection, B=Brush, C=Crop, Ctrl+J=Duplicate Layer, Ctrl+T=Free Transform, Ctrl+Alt+Shift+W=Export As PNG.',
  },
  {
    app: 'Excel / Google Sheets',
    tags: /\bexcel|sheet|spreadsheet|pivot|vlookup|xlookup|formula|sum|chart|filter|freeze\b/i,
    topics: [
      {
        match: /pivot/i,
        answer: 'In Excel or Sheets, click any cell inside your data table → Insert → PivotTable → OK. Drag a category (like Product or Month) into Rows, and a number (like Sales) into Values to summarize instantly.',
      },
      {
        match: /vlookup|xlookup|lookup|match/i,
        answer: 'Use =XLOOKUP(lookup_value, lookup_range, return_range) in modern Excel/Sheets — it is cleaner than VLOOKUP and never breaks when you insert columns.',
      },
      {
        match: /sum|average|if|formula|total|freeze/i,
        answer: 'Select the cell below a column of numbers and press Alt+= for instant AutoSum. To keep headers visible while scrolling, click View → Freeze Panes → Freeze Top Row.',
      },
    ],
    summary: 'Excel/Sheets: Insert→PivotTable for summaries, =XLOOKUP() for matching tables, Alt+= for AutoSum, View→Freeze Top Row, Data→Filter for sorting.',
  },
  {
    app: 'Salesforce / Zoho CRM',
    tags: /\bsalesforce|zoho|hubspot|crm|pipeline|opportunity|deal|contact|lead\b/i,
    topics: [
      {
        match: /lead|customer|contact|new|add/i,
        answer: 'In Salesforce or Zoho CRM, open the Leads or Customers tab on the left/top nav, click New, enter Name + Phone in the dedicated fields (keep Phone out of Email), set a Follow-up date, and click Save.',
      },
      {
        match: /convert|deal|opportunity|stage|pipeline/i,
        answer: 'Once a lead is qualified in CRM, click Convert to turn it into an Account, Contact, and Deal/Opportunity so you can track revenue stage by stage in the Pipeline view.',
      },
    ],
    summary: 'CRM workflow: Leads/Customers → New Lead → Name + Phone + Follow-up Task → Save → Convert qualified leads into Deals/Opportunities.',
  },
  {
    app: 'Tally Prime / GST',
    tags: /\btally|gst|gstr|voucher|ledger|invoice|accounting|billing\b/i,
    topics: [
      {
        match: /voucher|sales|purchase|invoice|bill/i,
        answer: 'In Tally Prime, open Gateway of Tally → Vouchers → press F8 for Sales Invoice (or F9 for Purchase). Pick the Party Ledger, select Stock Items with GST rates, and press Ctrl+A to save.',
      },
      {
        match: /gst|gstr|return|tax|hsn/i,
        answer: 'In Tally Prime, go to Display More Reports → GST Reports → GSTR-1 to review B2B/B2C invoices and check Uncertain Transactions before exporting JSON for the GST portal.',
      },
    ],
    summary: 'Tally Prime shortcuts: F8=Sales Voucher, F9=Purchase, F5=Payment, F6=Receipt, Ctrl+A=Accept/Save, Display→GST Reports→GSTR-1.',
  },
  {
    app: 'Blender',
    tags: /\bblender|3d|mesh|extrude|render|viewport|sculpt\b/i,
    topics: [
      {
        match: /move|rotate|scale|edit|extrude|model/i,
        answer: 'In Blender, select an object and press G to Grab/move, R to Rotate, S to Scale (follow with X, Y, or Z to lock an axis). Press Tab for Edit Mode and E to Extrude faces.',
      },
      {
        match: /render|camera|light|export/i,
        answer: 'In Blender, press Numpad 0 to preview the camera view, switch Render Engine to Cycles or Eevee in the right properties panel, and press F12 to render your image.',
      },
    ],
    summary: 'Blender shortcuts: G=Grab, R=Rotate, S=Scale, Tab=Edit Mode, E=Extrude, Ctrl+R=Loop Cut, F12=Render.',
  },
  {
    app: 'VS Code',
    tags: /\bvs ?code|vscode|terminal|command palette|debug|git|extension\b/i,
    topics: [
      {
        match: /terminal|command|palette|search|file/i,
        answer: 'In VS Code, press Ctrl+Shift+P to open the Command Palette (run any command by name), Ctrl+P to jump to any file, and Ctrl+` (backtick) to toggle the integrated terminal.',
      },
    ],
    summary: 'VS Code shortcuts: Ctrl+Shift+P=Command Palette, Ctrl+P=Quick Open File, Ctrl+`=Terminal, Alt+Click=Multi-cursor.',
  },
  {
    app: 'PowerPoint / Google Slides',
    tags: /\bpowerpoint|ppt|slides|presentation|deck|slide master\b/i,
    topics: [
      {
        match: /align|layout|clean|design|master|pdf/i,
        answer: 'In PowerPoint or Google Slides, select multiple boxes → Arrange → Align & Distribute for crisp layouts. Use View → Slide Master to update fonts/logos across every slide at once, then File → Export/Download as PDF.',
      },
    ],
    summary: 'Slides/PowerPoint: Arrange→Align for neat layouts, Slide Master for global styling, File→Download/Export PDF.',
  },
];

const STOP = new Set(['the','and','for','with','how','what','why','can','you','your','this','that','from','into','use','make','create','add','get','need','want','help','please','solly','here','there','when','where','does','are','have','will','would','could','should','about','into','onto','then','than']);

function tokenize(text) {
  return String(text || '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}+]+/gu, ' ')
    .split(/\s+/)
    .filter(w => w.length >= 2 && !STOP.has(w));
}

function tokenMatchScore(qTok, dTok) {
  if (qTok === dTok) return 3;
  if (qTok.length >= 4 && dTok.length >= 4 && (dTok.startsWith(qTok.slice(0, 4)) || qTok.startsWith(dTok.slice(0, 4)))) return 1.8;
  return 0;
}

const dynamicEntries = [];
export function addDynamicKnowledge(app, answer, summary = '') {
  if (!answer) return;
  dynamicEntries.unshift({ app: app || 'Custom Tutorial', answer: String(answer), summary: String(summary || answer) });
  if (dynamicEntries.length > 20) dynamicEntries.pop();
}

export function retrievePlaybook(query, workflow = '') {
  const q = String(query || '').trim();
  if (!q) return null;
  const qTokens = tokenize(q);
  if (!qTokens.length) return null;

  let best = null;
  let bestScore = 0;

  // Score dynamically learned session knowledge first
  for (const entry of dynamicEntries) {
    const dTokens = tokenize(entry.app + ' ' + entry.answer + ' ' + entry.summary);
    let score = 0;
    for (const qt of qTokens) {
      let maxHit = 0;
      for (const dt of dTokens) maxHit = Math.max(maxHit, tokenMatchScore(qt, dt));
      score += maxHit;
    }
    if (score > bestScore && score >= 4) {
      bestScore = score;
      best = entry;
    }
  }

  const lower=q.toLowerCase();
  const named=playbooks.map(pb=>({pb,index:Math.min(...pb.app.toLowerCase().split(' / ').map(name=>lower.indexOf(name)).filter(i=>i>=0))})).filter(hit=>Number.isFinite(hit.index)).sort((a,b)=>a.index-b.index).slice(0,1).map(hit=>hit.pb);
  for (const pb of named.length?named:playbooks) {
    const appTokens = tokenize(pb.app);
    const appHit = qTokens.some(qt => appTokens.some(at => tokenMatchScore(qt, at) >= 1.8));
    const wfBoost =
      (workflow === 'canva' && pb.app === 'Canva') ||
      (workflow === 'crm' && pb.app.includes('CRM')) ||
      (workflow === 'video' && (pb.app === 'DaVinci Resolve' || pb.app === 'Premiere Pro'))
        ? 1.2 : 0;

    for (const topic of pb.topics) {
      const dTokens = tokenize(pb.app + ' ' + topic.answer);
      let score = wfBoost + (appHit ? 3.5 : 0) + (topic.match.test(q)?3:0);
      for (const qt of qTokens) {
        let maxHit = 0;
        for (const dt of dTokens) maxHit = Math.max(maxHit, tokenMatchScore(qt, dt));
        score += maxHit;
      }
      if (score > bestScore) {
        bestScore = score;
        best = { app: pb.app, answer: topic.answer, summary: pb.summary, score };
      }
    }

    if (appHit) {
      const sumScore = 4.2 + wfBoost;
      if (sumScore > bestScore) {
        bestScore = sumScore;
        best = { app: pb.app, answer: pb.summary, summary: pb.summary, score: sumScore };
      }
    }
  }

  // Require meaningful semantic overlap so unrelated queries don't return false matches
  if (bestScore < 4.2 || !best) return null;
  return {
    ...best,
    provenance: {
      version: '2026-11',
      source_type: best.source_type || 'curated_playbook',
      reviewed_at: '2026-11-30',
      confidence: Number(Math.min(0.98, 0.55 + bestScore * 0.04).toFixed(2)),
    },
  };
}
