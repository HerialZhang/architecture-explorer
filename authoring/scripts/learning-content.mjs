import assert from 'node:assert/strict';
export function createLessons(c,data){
 assert.equal(data.snapshot_id,c.snapshot_id);assert.equal(data.runtime_executed,false);
 const objects=new Set([...c.modules,...c.interfaces].map(o=>o.id)),interfaces=new Map(c.interfaces.map(i=>[i.id,i])),sources=new Set(c.sources.map(s=>s.id));
 const enrich=new Map(data.enrichments.map(e=>[e.flow_id,e]));
 return [...c.flows,...data.additional_flows].map(flow=>{
  assert.equal(flow.runtime_executed,false);const e=enrich.get(flow.id);const view_id=data.view_bindings[flow.id];assert(c.views.some(v=>v.id===view_id),flow.id);
  const steps=flow.steps.map(s=>{const note=e?.steps.find(n=>n.step_id===s.id);for(const id of s.object_ids)assert(objects.has(id),id);for(const id of s.interface_ids)assert(interfaces.has(id),id);for(const id of s.source_refs)assert(sources.has(id),id);
   const members=new Set([...s.object_ids,...s.interface_ids]);
   return {...s,request:note?note.request:s.request??s.explanation,feedback:note?note.feedback:s.feedback??s.evidence_meaning,control:note?note.control:s.control??'本步是功能职责讲解，不产生机器人授权；具体执行权仍由已装配合同与本体边界决定。',mapping_ids:c.mappings.filter(m=>[...m.from_ids,...m.to_ids].some(id=>members.has(id))).map(m=>m.id)};
  });
  return {...flow,title:e?.title??flow.title,source_flow_id:c.flows.some(f=>f.id===flow.id)?flow.id:null,view_id,kind:'teaching_source_trace',steps};
 });
}
export function createSearchDocuments(c,chapters,lessons,book,guide){
 const all=[...c.modules,...c.interfaces],objects=new Map(all.map(o=>[o.id,o])),roles=new Map(guide.roles.map(r=>[r.id,r])),sources=new Map(c.sources.map(s=>[s.id,s]));
 const documents=[],plain=html=>html.replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim();
 const add=(kind,ref,title,location,text,aliases,anchor,extra={})=>documents.push({id:kind+':'+ref,kind,ref,snapshot_id:c.snapshot_id,title,location,text,aliases,anchor,...extra});
 for(const o of all){const r=roles.get(o.id),contract=o.contract;const location=(o.section==='paper'?'论文架构':'风行·天枢系统')+(o.owner_id?' / '+objects.get(o.owner_id).title:'');
  const words=[o.summary,...o.responsibilities??[],r?.explain??'',...o.source_refs.map(id=>sources.get(id).symbol+' '+sources.get(id).path)];
  if(contract)words.push(...contract.request_semantics,...contract.result_semantics,...contract.preconditions,...contract.failure_semantics,...['request_fields','feedback_fields','result_fields'].flatMap(k=>contract[k].map(f=>f.name+' '+f.meaning)),...contract.wire_types.flatMap(w=>[w.name,...w.fields.map(f=>f.name)]));
  add(contract?'interface':'module',o.id,o.title,location,words.join(' '),[o.id,r?.name??'',o.id.startsWith('impl.system')?'SystemApp 天枢':o.id.startsWith('impl.robot')?'RobotApp':''],book.objectAnchors[o.id]);
 }
 for(const ch of c.chapters)add('chapter',ch.id,ch.title,(ch.id.startsWith('chapter.paper')?'论文架构':ch.id.startsWith('chapter.research')?'Harness研究 / 待讨论':'风行·天枢系统')+' / 正文',plain(chapters.find(x=>x.id===ch.id).html),[ch.id],ch.id);
 for(const m of c.mappings)add('mapping',m.id,m.title,'论文与系统 / 双向对应',[m.rationale,...m.covered,...m.not_covered,...m.from_ids.map(id=>objects.get(id).title),...m.to_ids.map(id=>objects.get(id).title)].join(' '),[m.id],'comparison');
 for(const v of c.views)add('view',v.id,v.title,'架构图 / '+v.section,v.scope_note+' '+v.object_ids.map(id=>objects.get(id).title).join(' '),[v.id],book.inlineViews.includes(v.id)?'view:'+v.id:'interface-index');
 for(const f of lessons){add('flow',f.id,f.title,'任务讲解 / 教学流程',f.steps.map(s=>s.title+' '+s.explanation).join(' '),[f.id],'walkthrough',{flow_id:f.id,step_id:f.steps[0].id});for(const s of f.steps)add('step',s.id,s.title,'任务讲解 / '+f.title,[s.explanation,s.request,s.feedback,s.control].join(' '),[s.id,...s.interface_ids],'walkthrough',{flow_id:f.id,step_id:s.id});}
 for(const s of c.sources)add('source',s.id,s.title,(s.kind==='paper'?'论文':s.kind==='research'?'补充研究':'源码')+'依据截图',s.path+' '+s.symbol+' '+s.anchor,[s.id],s.kind==='paper'?'paper-overview':s.kind==='research'?'optimization':'implementation-overview');
 assert.equal(new Set(documents.map(d=>d.id)).size,documents.length);return documents;
}
