const data=await (await fetch('./candidate.json')).json();
const dialog=document.querySelector('#detail'),body=document.querySelector('#detail-content');
const escape=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
document.addEventListener('click',event=>{
 const button=event.target.closest('[data-source],[data-interface]');
 if(!button)return;
 const id=button.dataset.source||button.dataset.interface;
 const source=data.sources.find(s=>s.id===id),contract=data.contracts.find(c=>c.id===id);
 body.innerHTML=`<small>固定候选 ${data.product_commit.slice(0,9)}</small><h2>${escape(contract?.title||source.symbol)}</h2>`;
 if(button.dataset.interface&&contract)body.innerHTML+=`<dl>${[['调用者',contract.caller],['下游',contract.downstream],['输入',contract.input],['输出',contract.output],['条件与范围',contract.conditions]].map(([k,v])=>`<dt>${k}</dt><dd>${escape(v)}</dd>`).join('')}</dl>`;
 body.innerHTML+=`<p class="code">${escape(source.signature)}</p><p class="code">${escape(source.path)} : ${source.line}–${source.end_line}</p><p class="note">文件 SHA256：${source.sha256}</p><p>源码节选，展示第 ${source.line}–${source.excerpt_end} 行；完整函数范围见上方。只说明源码存在。</p><pre>${escape(source.excerpt)}</pre>`;
 dialog.showModal();
});
