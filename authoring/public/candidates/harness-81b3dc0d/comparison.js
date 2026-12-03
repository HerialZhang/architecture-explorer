const data=await (await fetch('./candidate.json')).json();
const dialog=document.querySelector('#detail'),body=document.querySelector('#detail-body');
const h=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const source=id=>data.sources.find(s=>s.id===id);
function sourceHTML(id){const s=source(id);return `<details><summary>源码依据 · ${h(s.symbol)}</summary><p class="source-meta">当前产品 ${data.product_commit.slice(0,12)}<br>${h(s.path)} : ${s.line}–${s.end_line}<br>文件 SHA256 ${s.sha256}</p><pre>${h(s.signature)}\n${h(s.excerpt)}</pre>${s.before?`<details><summary>查看重构起点的原函数节选</summary><p class="source-meta">${s.before.commit.slice(0,12)} · ${s.before.line}–${s.before.end_line} · ${s.before.sha256}</p><pre>${h(s.before.excerpt)}</pre></details>`:'<p class="source-meta">重构起点未找到同名函数。新增或搬移的职责以改前／改后说明为准。</p>'}<p class="source-meta">这是固定源码节选，仅说明实现存在；运行效果与证据范围单独记录。</p></details>`;}
const dl=rows=>`<dl class="contract-dl">${rows.map(([k,v])=>`<dt>${h(k)}</dt><dd>${h(v)}</dd>`).join('')}</dl>`;
function contractHTML(c){return `<h3>${h(c.title)}</h3>${dl([['调用者',c.caller],['下游',c.downstream],['输入',c.input],['输出',c.output],['条件与失败',c.conditions]])}`;}
async function render(id){
 let title,html;
 if(id==='plan'){title='完整重构方案 v2.5';html='<pre>'+h(await (await fetch('./plan.md')).text())+'</pre>';}
 else if(id.startsWith('layer-')){const o=data.overview.find(o=>'layer-'+o.id===id);title=o.title;html=`<p class="dialog-summary">${h(o.owner)}</p>${dl([['输入',o.input],['输出',o.output],['本轮变化',o.change]])}${o.refs.map(sourceHTML).join('')}`;}
 else if(id.startsWith('change-')){const c=data.changes.find(c=>'change-'+c.slug===id);title=c.short_title;const contracts=data.contracts.filter(i=>c.refs.includes(i.id));html=`<p class="source-meta">${h(c.id)} · 提交 ${h(c.commit)}</p><div class="before-after-detail"><div><h3>之前</h3><p>${h(c.before)}</p></div><div><h3>现在</h3><p>${h(c.after)}</p></div></div><h3>在真实任务里意味着什么</h3><p class="detail-example">${h(c.example)}</p><p>${h(c.benefit)}</p>${contracts.map(contractHTML).join('')}<h3>已经验证到哪一层</h3><p class="detail-evidence">${h(c.proof)}</p><h3>固定版本的源码依据</h3>${c.refs.map(sourceHTML).join('')}`;}
 else if(id.startsWith('interface-')){const key=id.slice(10);const c=data.contracts.find(c=>c.id===key);title=c.title;html=contractHTML(c)+sourceHTML(key);}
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
const observer=new IntersectionObserver(entries=>{for(const entry of entries)if(entry.isIntersecting){links.forEach(a=>a.classList.toggle('active',a.hash==='#'+entry.target.id));}},{rootMargin:'-10% 0px -70% 0px'});
document.querySelectorAll('main section,.change-group').forEach(s=>observer.observe(s));
