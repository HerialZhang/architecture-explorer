import assert from 'node:assert/strict';

// A teaching view of fixed source: layout changes do not change its contracts.
export function umlReading(data, h) {
  const u = data.software_architecture.uml_reading;
  const modules = new Map(data.software_architecture.modules.map(m => [m.id, m]));
  const contracts = new Map(data.contracts.map(c => [c.id, c]));
  const sources = new Map(data.sources.map(s => [s.id, s]));
  const cards = new Map(u.data_contracts.map(c => [c.id, c]));
  assert.equal(u.product_commit, data.product_commit);
  assert.equal(cards.size, u.data_contracts.length);
  assert.equal(new Set(u.graphs.map(g => g.id)).size, u.graphs.length);
  for (const c of cards.values()) {
    for (const id of c.interfaces) assert(contracts.has(id), `Unknown UML contract ${id}`);
    for (const id of c.sources) assert(sources.has(id), `Unknown UML source ${id}`);
    for (const side of [c.input, c.output]) {
      if (side.example && side.language === 'json') JSON.parse(side.example);
      assert(side.format && side.note && side.fields.length);
    }
  }
  const cardLink = id => `#uml-data-${id}`;
  const moduleAttrs = id => id ? `role="button" tabindex="0" data-panel="module-${id}"` : '';
  function markers(id) {
    return `<defs><marker id="${id}-call" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="currentColor"/></marker><marker id="${id}-open" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M1 1L9 5L1 9" fill="none" stroke="currentColor" stroke-width="1.5"/></marker><marker id="${id}-diamond" viewBox="0 0 12 10" refX="0" refY="5" markerWidth="10" markerHeight="8" orient="auto"><path d="M0 5L6 0L12 5L6 10z" fill="currentColor"/></marker></defs>`;
  }
  function node(n) {
    if (n.module) assert(modules.has(n.module), `Unknown UML module ${n.module}`);
    const kind = n.kind;
    const stereotype = {component:'«component»', object:'对象实例', data:'对象节点 / 数据'}[kind];
    const title = kind === 'object' && !n.labels[0].includes(':') ? ': ' + n.labels[0] : n.labels[0];
    return `<g class="uml-node uml-${kind}" ${moduleAttrs(n.module)} aria-label="${h(n.labels.join(' · '))}"><rect x="${n.x}" y="${n.y}" width="${n.w}" height="${n.h}" rx="2"/><text class="uml-stereotype" x="${n.x+17}" y="${n.y+22}">${h(stereotype)}</text>${kind==='component'?`<rect class="uml-component-symbol" x="${n.x+n.w-29}" y="${n.y+12}" width="15" height="21"/><rect class="uml-component-symbol" x="${n.x+n.w-34}" y="${n.y+15}" width="10" height="5"/><rect class="uml-component-symbol" x="${n.x+n.w-34}" y="${n.y+25}" width="10" height="5"/>`:''}<text class="uml-node-title" ${kind==='object'?'text-decoration="underline"':''} x="${n.x+17}" y="${n.y+49}">${h(title)}</text>${n.labels.slice(1).map((line,i)=>`<text class="uml-node-note" x="${n.x+17}" y="${n.y+76+i*22}">${h(line)}</text>`).join('')}</g>`;
  }
  function edge(g, e) {
    assert(cards.has(e.data), `Unknown UML data link ${e.data}`);
    const points=e.points.split(' ').map(p=>p.split(',').map(Number));
    for(let i=1;i<points.length;i++) {
      const [x,y]=points[i-1], [xx,yy]=points[i];
      assert(x===xx || y===yy, `Non-orthogonal UML edge ${g.id}/${e.id}`);
      for(const n of g.nodes) {
        const inside=x===xx ? x>n.x && x<n.x+n.w && Math.max(Math.min(y,yy),n.y)<Math.min(Math.max(y,yy),n.y+n.h)
          : y>n.y && y<n.y+n.h && Math.max(Math.min(x,xx),n.x)<Math.min(Math.max(x,xx),n.x+n.w);
        assert(!inside, `UML edge through object ${g.id}/${e.id}/${n.id}`);
      }
    }
    const ownership=e.kind==='ownership';
    return `<a class="uml-edge ${h(e.kind)}" href="${cardLink(e.data)}" aria-label="查看${h(e.label)}的数据格式"><polyline class="uml-edge-hit" points="${e.points}"/><polyline class="uml-edge-line" points="${e.points}" ${ownership?`marker-start="url(#${g.id}-diamond)"`:`marker-end="url(#${g.id}-${e.kind==='call'?'call':'open'})"`}/><text x="${e.x}" y="${e.y}" text-anchor="middle">${h(e.label)}</text></a>`;
  }
  function sequence(g) {
    const xs=new Map(g.participants.map((p,i)=>[p.id,1200*(i+.5)/g.participants.length]));
    const y=i=>185+i*76;
    const frames=g.frames.map(f=>`<g class="uml-fragment"><rect x="18" y="${y(f.start)-45}" width="1164" height="${y(f.end)-y(f.start)+91}"/><path d="M18 ${y(f.start)-45}h52v25h-52"/><text x="28" y="${y(f.start)-27}">${h(f.operator)}</text><text class="uml-frame-condition" x="87" y="${y(f.start)-27}">${h(f.label)}</text>${f.divider!==undefined?`<line x1="18" y1="${y(f.divider)-40}" x2="1182" y2="${y(f.divider)-40}" class="uml-fragment-divider"/>`:''}</g>`).join('');
    const participants=g.participants.map(p=>{
      assert(modules.has(p.module));
      const x=xs.get(p.id), w=1200/g.participants.length-28;
      return `<line class="uml-lifeline" x1="${x}" y1="128" x2="${x}" y2="${g.height-35}"/><g class="uml-participant" ${moduleAttrs(p.module)} aria-label="${h(p.labels.join(' '))}"><rect x="${x-w/2}" y="43" width="${w}" height="83"/><text x="${x}" y="76" text-anchor="middle">${h(p.labels[0])}</text><text class="uml-participant-note" x="${x}" y="105" text-anchor="middle">${h(p.labels[1])}</text></g>`;
    }).join('');
    const messages=g.messages.map((m,i)=>{
      assert(xs.has(m.from_id)&&xs.has(m.to_id)&&cards.has(m.data));
      const x=xs.get(m.from_id),xx=xs.get(m.to_id),yy=y(i),self=x===xx;
      const points=self?`${x},${yy} ${x+126},${yy} ${x+126},${yy+26} ${x},${yy+26}`:`${x},${yy} ${xx},${yy}`;
      return `<a class="uml-edge ${h(m.kind)}" href="${cardLink(m.data)}" aria-label="${i+1} ${h(m.label)}：查看数据"><polyline class="uml-edge-hit" points="${points}"/><polyline class="uml-edge-line" points="${points}" marker-end="url(#${g.id}-${m.kind==='call'?'call':'open'})"/><text x="${self?x+14:(x+xx)/2}" y="${yy-12}" text-anchor="${self?'start':'middle'}">${String(i+1).padStart(2,'0')} ${h(m.label)}</text></a>`;
    }).join('');
    return frames+participants+messages;
  }
  function view(g,index) {
    const segments=g.edges.flatMap(e=>{
      const points=e.points.split(' ').map(p=>p.split(',').map(Number));
      return points.slice(1).map((p,i)=>({edge:e.id,a:points[i],b:p}));
    });
    for(let i=0;i<segments.length;i++) for(let j=i+1;j<segments.length;j++) {
      const p=segments[i],q=segments[j];
      if(p.edge===q.edge)continue;
      const vertical=p.a[0]===p.b[0]&&q.a[0]===q.b[0]&&p.a[0]===q.a[0];
      const horizontal=p.a[1]===p.b[1]&&q.a[1]===q.b[1]&&p.a[1]===q.a[1];
      if(vertical||horizontal){
        const k=vertical?1:0;
        const overlap=Math.min(Math.max(p.a[k],p.b[k]),Math.max(q.a[k],q.b[k]))-Math.max(Math.min(p.a[k],p.b[k]),Math.min(q.a[k],q.b[k]));
        assert(overlap<=0,`Overlapping UML edges ${g.id}/${p.edge}/${q.edge}`);
      }
    }
    const body=g.kind==='sequence'?sequence(g):g.edges.map(e=>edge(g,e)).join('')+g.nodes.map(node).join('');
    const dataIds=[...new Set(g.kind==='sequence'?g.messages.map(m=>m.data):g.edges.map(e=>e.data))];
    return `<section class="uml-view" id="${g.id}"><header><span class="uml-view-number">${String(index+1).padStart(2,'0')}</span><div><h3>${h(g.title)}</h3><p>${h(g.question)}</p></div></header><svg viewBox="0 0 1200 ${g.height}" class="uml-diagram" role="group" aria-label="${h(g.title)}">${markers(g.id)}${body}</svg><p class="uml-view-note">${h(g.note)}</p><nav class="uml-format-jumps" aria-label="本图的数据交接">${dataIds.map(id=>`<a href="${cardLink(id)}">${h(cards.get(id).title)}</a>`).join('')}</nav></section>`;
  }
  function side(s,title) {
    return `<div class="uml-io"><h5>${title}</h5><p class="uml-format">${h(s.format)}</p><table><thead><tr><th>字段 / 参数</th><th>类型与条件</th><th>意思</th></tr></thead><tbody>${s.fields.map(f=>`<tr><th scope="row"><code>${h(f.name)}</code></th><td><code>${h(f.type)}</code><span>${h(f.rule)}</span></td><td>${h(f.meaning)}</td></tr>`).join('')}</tbody></table>${s.example?`<div class="uml-example-label">${s.language==='idl'?'真实 ROS IDL 定义':'教学数据 · 明确节选'}</div><pre><code>${h(s.example)}</code></pre>`:''}<p class="uml-data-note">${h(s.note)}</p></div>`;
  }
  function dataCard(c,index) {
    return `<article class="uml-data-card" id="uml-data-${c.id}"><header><span>${String(index+1).padStart(2,'0')}</span><div><h4>${h(c.title)}</h4><p>${h(c.transport)}</p></div></header><div class="uml-handoff"><div><b>谁调用</b><p>${h(c.caller)}</p></div><span aria-hidden="true">→</span><div><b>谁提供</b><p>${h(c.provider)}</p></div></div><div class="uml-io-grid">${side(c.input,'输入：交给它什么')}${side(c.output,'输出：它交回什么')}</div><div class="uml-semantics"><h5>读这段链路时，记住这些区别</h5><ul>${c.rules.map(r=>`<li>${h(r)}</li>`).join('')}</ul></div><footer><span>核对真实接口与固定源码</span>${c.interfaces.map(id=>`<button data-panel="interface-${id}">${h(contracts.get(id).title)}</button>`).join('')}<details class="uml-source-note"><summary>字段来源与范围（纯文本）</summary>${c.sources.map(id=>{const s=sources.get(id);return `<p><code>${h(s.path)} : ${s.line}–${s.end_line}</code><br>${h(s.symbol)} · ${data.product_commit.slice(0,8)}<br>SHA256 <code>${h(s.sha256)}</code></p>`;}).join('')}</details></footer></article>`;
  }
  const links=u.graphs.map(g=>`<a href="#${g.id}">${h(g.title)}</a>`).join('');
  const html=`<section class="uml-reading" id="${u.id}"><p class="eyebrow">先分清对象，再读链路和数据</p><h2>${h(u.title)}</h2><p class="section-intro">${h(u.intro)}</p><p class="uml-scope">${h(u.scope)}</p><div class="uml-vocabulary">${u.glossary.map(row=>`<article><h3>${h(row.term)}</h3><p>${h(row.meaning)}</p><p>${h(row.example)}</p></article>`).join('')}</div><nav class="uml-level-jumps" aria-label="逐层阅读 UML">${links}<a href="#uml-data-formats">逐段输入输出格式</a></nav><div class="uml-legend"><span>组件：带组件符号的矩形</span><span>对象：带下划线的实例名</span><span>实线：调用 / 对象交付</span><span>虚线：返回或参考输入</span><span>黑菱形：持有关系</span><p>矩形的种类、线的协议和数据各有含义。点模块查职责；点线沿当前长页定位到格式，不跳新页面。</p></div>${u.graphs.map(view).join('')}<section class="uml-data-formats" id="uml-data-formats"><h3>逐段看数据：输入、输出与格式</h3><p>这些是同一条普通任务链的不同合同。下面区分完整字段范围、真实 IDL 和明确节选；教学值不表示运行记录，也不能直接当作可执行任务提交。</p><nav class="uml-format-index" aria-label="输入输出合同目录">${u.data_contracts.map((c,i)=>`<a href="${cardLink(c.id)}"><small>${String(i+1).padStart(2,'0')}</small>${h(c.title)}</a>`).join('')}</nav>${u.data_contracts.map(dataCard).join('')}</section><section class="uml-identities" id="uml-identity-guide"><h3>最后把几种身份对齐</h3><table><thead><tr><th>身份</th><th>它标识什么</th><th>不能混淆的地方</th></tr></thead><tbody>${u.identities.map(row=>`<tr>${row.map(v=>`<td>${h(v)}</td>`).join('')}</tr>`).join('')}</tbody></table><div class="uml-reading-rules">${u.reading_notes.map(note=>`<p>${h(note)}</p>`).join('')}</div><details><summary>UML 表达依据与本页范围</summary>${u.references.map(ref=>`<p><strong>${h(ref.title)}</strong><br>${h(ref.use)}</p><code>${h(ref.address)}</code>`).join('')}</details></section></section>`;
  return {html, counts:{views:u.graphs.length,data_contracts:u.data_contracts.length,sources:new Set(u.data_contracts.flatMap(c=>c.sources)).size}};
}
