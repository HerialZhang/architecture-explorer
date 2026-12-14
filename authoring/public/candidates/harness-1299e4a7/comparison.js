const contentVersion=new URL(import.meta.url).search;
const data=await (await fetch('./candidate.json'+contentVersion)).json();
const dialog=document.querySelector('#detail'),body=document.querySelector('#detail-body');
const h=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const source=id=>data.sources.find(s=>s.id===id);
function sourceHTML(id){const s=source(id);return `<details><summary>源码依据 · ${h(s.symbol)}</summary><p class="source-meta">当前产品 ${data.product_commit.slice(0,12)}<br>${h(s.path)} : ${s.line}–${s.end_line}<br>文件 SHA256 ${s.sha256}</p><pre>${h(s.signature)}\n${h(s.excerpt)}</pre>${s.before?`<details><summary>查看重构起点的原函数节选</summary><p class="source-meta">${s.before.commit.slice(0,12)} · ${s.before.line}–${s.before.end_line} · ${s.before.sha256}</p><pre>${h(s.before.excerpt)}</pre></details>`:`<p class="source-meta">${h(s.source_note||'重构起点未找到同名函数。新增或搬移的职责以改前／改后说明为准。')}</p>`}<p class="source-meta">这是固定源码节选，仅说明实现存在；运行效果与证据范围单独记录。</p></details>`;}
const dl=rows=>`<dl class="contract-dl">${rows.map(([k,v])=>`<dt>${h(k)}</dt><dd>${h(v)}</dd>`).join('')}</dl>`;
function contractHTML(c){const module=c.module_id?data.software_architecture.modules.find(m=>m.id===c.module_id):null;return `<h3>${h(c.title)}</h3><p class="contract-purpose">${h(c.purpose)}</p>${dl([['直接负责对象',c.actor],...(module?[['所属模块',module.owner+' / '+module.name],['模块目录',module.folder],['准确符号',c.symbol],['源码文件',c.path]]:[]),['实际类型',c.kind],['入口',c.entry],['调用者',c.caller],['下游',c.downstream],['输入',c.input],['输出',c.output],['条件与失败',c.conditions]])}`;}
async function render(id){
 let title,html;
 if(id.startsWith('module-')){const module=data.software_architecture.modules.find(m=>'module-'+m.id===id);title=module.name;const contracts=module.interfaces.map(key=>data.contracts.find(c=>c.id===key));const refs=[...new Set([...contracts.flatMap(c=>c.sources||[c.id]),...(module.sources||[])])];html=dl([['所在层',module.owner],...(module.nature?[['对象性质',module.nature]]:[]),['模块目录',module.folder],['职责',module.role],['维护的状态与责任',module.decision],...(module.relations?[['与其他对象的关系',module.relations]]:[]),['沿用与修改',module.change]])+(module.children?`<h3>这个阅读分组包含的实际对象</h3><div class="module-tags">${module.children.map(id=>{const m=data.software_architecture.modules.find(m=>m.id===id);return `<button data-panel="module-${id}">${h(m.name)} · ${h(m.nature)}</button>`;}).join('')}</div>`:'')+`<h3>对外与内部软件接口</h3>${contracts.map(contractHTML).join('')}<h3>对应的实际改动</h3>${module.changes.length?module.changes.map(key=>{const c=data.changes.find(c=>c.slug===key);return `<h3>${h(c.short_title)}</h3>${dl([['以前',c.before],['现在',c.after],['收益',c.benefit],['验证范围',c.proof]])}`;}).join(''):'<p>这里解释原有模块的职责与调用，没有将它计作本轮新增能力。</p>'}<h3>固定源码与核对范围</h3>${refs.map(sourceHTML).join('')}`;}
 else if(id.startsWith('reader-')){const step=data.reader.steps.find(s=>'reader-'+s.id===id);title=step.title;const mapped=data.changes.filter(c=>step.changes.includes(c.slug));const refs=[...new Set([...step.refs,...step.interfaces.flatMap(key=>{const c=data.contracts.find(c=>c.id===key);return c.sources||[c.id];}),...mapped.flatMap(c=>c.refs)])];html=`<p class="source-meta">${h(step.status)}</p><p class="reader-detail-note">${h(step.question)}<br>${h(step.purpose)}</p><h3>本步的真实软件接口</h3>${step.interfaces.map(key=>contractHTML(data.contracts.find(c=>c.id===key))).join('')}<h3>到底修改了什么</h3>${mapped.length?mapped.map(c=>`<h3>${h(c.short_title)}</h3>${dl([['改前',c.before],['改后',c.after],['实际检查范围',c.proof],['提交',c.commit]])}`).join(''):'<p>本步讲解沿用的原职责，没有把它标为本轮新增能力。</p>'}<h3>来源与核对范围</h3><p class="source-meta">调用者、函数节选和基线分别核对。运行装配与实际验证不由源码存在推定。</p>${refs.map(sourceHTML).join('')}`;}
 else if(id==='plan'){title='完整重构方案 v2.6';html='<pre>'+h(await (await fetch('./plan.md'+contentVersion)).text())+'</pre>';}
 else if(id.startsWith('layer-')){const o=data.overview.find(o=>'layer-'+o.id===id);title=o.title;html=`<p class="dialog-summary">${h(o.owner)}</p>${dl([['输入',o.input],['输出',o.output],['本轮变化',o.change]])}${o.refs.map(sourceHTML).join('')}`;}
 else if(id.startsWith('change-')){const c=data.changes.find(c=>'change-'+c.slug===id);title=c.short_title;const contracts=data.contracts.filter(i=>c.refs.includes(i.id));html=`<p class="source-meta">${h(c.id)} · 提交 ${h(c.commit)}</p><div class="before-after-detail"><div><h3>之前</h3><p>${h(c.before)}</p></div><div><h3>现在</h3><p>${h(c.after)}</p></div></div><h3>在真实任务里意味着什么</h3><p class="detail-example">${h(c.example)}</p><p>${h(c.benefit)}</p>${contracts.map(contractHTML).join('')}<h3>已经验证到哪一层</h3><p class="detail-evidence">${h(c.proof)}</p><h3>固定版本的源码依据</h3>${c.refs.map(sourceHTML).join('')}`;}
 else if(id.startsWith('interface-')){const key=id.slice(10);const c=data.contracts.find(c=>c.id===key);title=c.title;html=contractHTML(c)+(c.sources||[key]).map(sourceHTML).join('');}
 else {const r=data.remaining_visual.find(r=>'remaining-'+r.id===id);title=r.title;html=`<p class="badge amber">${h(r.type)}</p><p class="dialog-summary">${h(r.text)}</p><h3>完成证明</h3><p>${h(r.proof)}</p><p class="detail-evidence">本页更新不启动系统、模型或物理；源码、装配和实际运行分别记录。</p>`;}
 body.innerHTML=`<h2 id="detail-title">${h(title)}</h2>${html}`;
 if(!dialog.open)dialog.showModal();
 dialog.scrollTop=0;
}
function sync(){const hash=decodeURIComponent(location.hash);if(hash.startsWith('#detail-'))render(hash.slice(8));else if(dialog.open)dialog.close();}
function open(id){history.pushState({comparisonDetail:true,returnHash:location.hash},'', '#detail-'+id);render(id);}
document.addEventListener('click',event=>{const trigger=event.target.closest('[data-panel]');if(trigger)open(trigger.dataset.panel);});
document.addEventListener('keydown',event=>{const trigger=event.target.closest('g[data-panel]');if(trigger&&(event.key==='Enter'||event.key===' ')){event.preventDefault();open(trigger.dataset.panel);}});
dialog.addEventListener('close',()=>{if(location.hash.startsWith('#detail-')){if(history.state?.comparisonDetail)history.back();else history.replaceState(null,'',location.pathname+'#overview');}});
window.addEventListener('popstate',sync);window.addEventListener('hashchange',sync);sync();
const links=[...document.querySelectorAll('.toc a')];
const readingSections=[...document.querySelectorAll('main [id]')].filter(section=>links.some(a=>a.hash==='#'+section.id));
function markReadingPosition(){
 let current=readingSections[0];
 for(const section of readingSections){if(section.getBoundingClientRect().top<=window.innerHeight*.2)current=section;}
 const hash='#'+current.id;
 for(const a of links){
  const selected=a.hash===hash;
  a.classList.toggle('active',selected);
  a.classList.remove('active-parent');
  if(selected)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');
 }
 const selected=document.querySelector('.scope-toc a.active');
 if(selected){
  const root=document.querySelector('.scope-toc-root');
  if(selected!==root)root.classList.add('active-parent');
  const group=selected.closest('.scope-toc-group');
  if(group&&selected!==group.firstElementChild)group.firstElementChild.classList.add('active-parent');
 }
}
window.addEventListener('scroll',markReadingPosition,{passive:true});
window.addEventListener('resize',markReadingPosition);
window.addEventListener('hashchange',markReadingPosition);
markReadingPosition();
