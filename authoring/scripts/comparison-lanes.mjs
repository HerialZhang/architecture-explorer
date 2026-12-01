import assert from 'node:assert/strict';
export function createComparisonLanes(view){
 // ponytail: one paper node per representative lane; the full mapping keeps any additional paper members in its record.
 const groups=new Map();for(const edge of view.edges){const group=groups.get(edge.mapping_id)??[];group.push(edge);groups.set(edge.mapping_id,group);}
 const lanes=[...groups].map(([mapping_id,edges])=>{
  const from=[...new Set(edges.map(e=>e.from_id))],to=[...new Set(edges.map(e=>e.to_id))];assert.equal(from.length,1,'代表图横排应只有一个论文职责；变更需重新设计布局');
  const height=to.length*144+16,left={id:from[0],x:24,y:(height-112)/2,width:310,height:112};
  const right=to.map((id,i)=>({id,x:556,y:24+i*144,width:420,height:112}));let up=0,down=0;const channelStep=180/(edges.length+1);
  const lines=edges.map((e,i)=>{const target=right.find(n=>n.id===e.to_id),sy=left.y+16+(i+1)*80/(edges.length+1),ty=target.y+56,x=ty<sy?354+up++*channelStep:536-down++*channelStep;return {id:e.id,points:[{x:334,y:sy},{x,y:sy},{x,y:ty},{x:556,y:ty}]};});
  return {mapping_id,width:1000,height,nodes:[left,...right],edges:lines};
 });
 return {lanes,isolated:view.object_ids.filter(id=>!view.edges.some(e=>e.from_id===id||e.to_id===id))};
}
