import assert from 'node:assert/strict';
export function createNavigation(c,s){
 const pages=s.sections.map(p=>({...p,id:'section:'+p.id,kind:'section',ref:p.id}));
 for(const o of c.modules){const parent=s.object_parents[o.id];assert(parent,'尚未核对阅读归属：'+o.id);pages.push({id:'object:'+o.id,kind:'object',ref:o.id,title:o.title,parent,section:o.section});}
 for(const o of c.interfaces)pages.push({id:'object:'+o.id,kind:'object',ref:o.id,title:o.title,parent:'object:'+o.owner_id,section:o.section});
 for(const o of c.chapters)pages.push({id:'chapter:'+o.id,kind:'chapter',ref:o.id,title:o.title,parent:s.chapter_parents[o.id],section:o.id.startsWith('chapter.paper.')?'paper':o.id.startsWith('chapter.research.')?'optimization':'implementation'});
 for(const o of c.views)pages.push({id:'view:'+o.id,kind:'view',ref:o.id,title:o.title,parent:s.view_parents[o.id],section:o.section==='paper'?'paper':'implementation'});
 for(const o of c.mappings)pages.push({id:'mapping:'+o.id,kind:'mapping',ref:o.id,title:o.title.replace('W02样例：',''),parent:'section:mapping-records',section:'implementation'});
 const byid=new Map(pages.map(p=>[p.id,p]));assert.equal(pages.length,byid.size);
 for(const p of pages){const seen=new Set();let q=p;while(q.parent){assert(!seen.has(q.id),'阅读树循环：'+q.id);seen.add(q.id);assert(byid.has(q.parent),'未收录父级：'+q.parent);q=byid.get(q.parent);}assert(['section:paper-overview','section:implementation-overview','section:optimization'].includes(q.id));}
 return pages;
}
