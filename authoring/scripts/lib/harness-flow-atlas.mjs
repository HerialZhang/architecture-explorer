import assert from 'node:assert/strict';

// Content and source identifiers stay in candidate.json; this file only renders them.
export function flowAtlas(data, escape) {
  const h = escape;
  const content = data.software_architecture.flow_atlas;
  const modules = new Map(data.software_architecture.modules.map(m => [m.id, m]));
  const contracts = new Map(data.contracts.map(c => [c.id, c]));
  const kinds = {call:'接口请求', data:'数据交付', feedback:'事实 / 结果返回', decision:'条件 / 决策边界'};
  const unique = rows => assert.equal(new Set(rows.map(r => r.id)).size, rows.length);
  unique(content.flows); unique(content.authority); unique(content.literature);
  assert.deepEqual(content.flows.map(f => f.id), data.software_architecture.process_flows.map(f => f.id));
  const moduleButton = id => `<button data-panel="module-${id}">${h(modules.get(id).name)}</button>`;
  const interfaceButton = id => `<button data-panel="interface-${id}" title="${h(contracts.get(id).purpose)}">${h(contracts.get(id).symbol)}</button>`;
  for (const row of content.authority) {
    assert(row.decides && row.requires && row.boundary);
    row.modules.forEach(id => assert(modules.has(id)));
    row.interfaces.forEach(id => assert(contracts.has(id)));
  }
  const drawnInterfaces = new Set(content.flows.flatMap(f => f.events.flatMap(e => e.interfaces)));
  const authority = `<section class="authority-section" id="harness-authority"><header><p class="eyebrow">权责不是“都由 Harness 负责”</p><h3>谁有权决定，谁必须提供证据</h3><p>同一个任务中，确认权、调度权、控制权和完成判定分属不同对象。它们通过原接口交接，不能相互代签。</p></header><div class="authority-table"><table><thead><tr><th>责任归属</th><th>有权决定什么</th><th>依据什么 · 边界在哪里</th></tr></thead><tbody>${content.authority.map(row => `<tr id="authority-${row.id}"><th scope="row"><strong>${h(row.owner)}</strong><div class="authority-modules">${row.modules.map(moduleButton).join('')}</div></th><td>${h(row.decides)}<div class="authority-interfaces">${row.interfaces.map(interfaceButton).join('')}</div></td><td><p><b>依据</b>${h(row.requires)}</p><p><b>边界</b>${h(row.boundary)}</p></td></tr>`).join('')}</tbody></table></div></section>`;

  function sequence(f) {
    unique(f.lanes); unique(f.events);
    assert.equal(f.lanes.length, 4, 'A readable collaboration diagram has four responsibility lanes');
    const laneIndex = new Map(f.lanes.map((l, i) => [l.id, i]));
    for (const lane of f.lanes) lane.modules.forEach(id => assert(modules.has(id)));
    const xs = [75, 225, 375, 525];
    const arrows = f.events.map((event, index) => {
      assert(laneIndex.has(event.from_lane) && laneIndex.has(event.to_lane));
      assert(kinds[event.kind] && event.payload && event.outcome && event.condition);
      event.interfaces.forEach(id => assert(contracts.has(id)));
      const x = xs[laneIndex.get(event.from_lane)], target = xs[laneIndex.get(event.to_lane)];
      const selfDirection = x > 450 ? -1 : 1;
      const points = x === target ? `${x},29 ${x+48*selfDirection},29 ${x+48*selfDirection},65 ${x},65` : `${x},47 ${target},47`;
      const labelX = x === target ? x+64*selfDirection : (x+target)/2;
      const labelAnchor = x === target ? (selfDirection>0?'start':'end') : 'middle';
      const contract = event.interfaces[0];
      return `<article class="collaboration-event ${event.kind}" id="flow-${f.id}-${event.id}"><div class="flow-message"><span class="flow-message-order">${String(index+1).padStart(2,'0')}</span><h5>${h(event.title)}</h5><p class="flow-condition">${h(event.condition)}</p><div class="flow-contracts">${event.interfaces.map(interfaceButton).join('')}</div><dl><dt>传递</dt><dd>${h(event.payload)}</dd><dt>结果</dt><dd>${h(event.outcome)}</dd></dl></div><div class="flow-arrow-cell"><svg viewBox="0 0 600 94" role="img" aria-label="${h(f.lanes[laneIndex.get(event.from_lane)].title)} 到 ${h(f.lanes[laneIndex.get(event.to_lane)].title)}：${h(event.title)}"><defs><marker id="flow-arrow-${f.id}-${event.id}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z"/></marker></defs><g class="flow-lifelines" aria-hidden="true">${xs.map(xx => `<line x1="${xx}" y1="0" x2="${xx}" y2="94"/>`).join('')}</g><g class="flow-interaction" role="button" tabindex="0" data-panel="interface-${contract}" aria-label="查看${h(contracts.get(contract).symbol)}"><polyline class="flow-hit" points="${points}"/><polyline class="flow-line" points="${points}" marker-end="url(#flow-arrow-${f.id}-${event.id})"/><circle class="flow-endpoint" cx="${x}" cy="${x===target?29:47}" r="5"/><text x="${labelX}" y="${x===target?49:28}" text-anchor="${labelAnchor}">${h(kinds[event.kind])}</text></g></svg><p class="flow-direction">${h(f.lanes[laneIndex.get(event.from_lane)].title)} <span aria-hidden="true">→</span> ${x===target?'本职责内部处理':h(f.lanes[laneIndex.get(event.to_lane)].title)}</p></div></article>`;
    }).join('');
    return `<section class="collaboration-diagram" id="flow-diagram-${f.id}" aria-label="${h(f.title)}"><header><p class="eyebrow">逻辑 · 接口 · 数据</p><h4>${h(f.title)}</h4><p>${h(f.reading)}</p></header><div class="collaboration-heading"><div><strong>向下读每一笔交接</strong><span>准确接口 · 输入内容 · 返回与去向</span></div><div class="collaboration-lanes">${f.lanes.map(l => `<div><strong>${h(l.title)}</strong>${l.modules.map(moduleButton).join('')}</div>`).join('')}</div></div><div class="collaboration-events">${arrows}</div><footer>线条表示按已列接口完成的职责交接；每行的接口按钮与箭头打开同一份合同。条件分支只在满足条件时发生；图示不是实际运行记录。</footer></section>`;
  }
  const sequences = new Map(content.flows.map(f => [f.id, sequence(f)]));
  const literature = `<section class="flow-literature" id="harness-flow-literature"><p class="eyebrow">借鉴表达方法，不冒充当前实现依据</p><h3>为什么这样画</h3><div>${content.literature.map(l => `<article><h4>${h(l.title)}</h4><p>${h(l.idea)}</p><p class="literature-use"><b>用于本页</b>${h(l.use)}</p><details><summary>文献名称、原文位置与地址</summary><p>${h(l.source)}<br>${h(l.location)}</p><code>${h(l.address)}${l.also?`<br>${h(l.also)}`:''}</code><p>上文为中文概述；地址按纯文本展示。代码结论仍来自本页的固定源码节选。</p></details></article>`).join('')}</div></section>`;
  return {authority, literature, sequence: id => sequences.get(id), intro:content.intro+` 六图选取 ${drawnInterfaces.size} 条代表性接口；全部 ${data.contracts.length} 条仍可在各分支详解与完整清单查阅。`, counts:{flows:content.flows.length,events:content.flows.reduce((n,f)=>n+f.events.length,0),authority:content.authority.length,literature:content.literature.length,drawn_interfaces:drawnInterfaces.size}};
}
