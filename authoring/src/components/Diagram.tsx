import {ComparisonOverview} from './ComparisonOverview';
import {useState} from 'react';
import {C,layouts,objects,name} from '../data';
export function Diagram({id,onObject,onMapping,onEdge,selectedEdge,highlightIds=[],instance='main',selectedMapping}:{id:string;onObject:(id:string)=>void;onMapping:(id:string)=>void;onEdge:(id:string)=>void;selectedEdge?:string;highlightIds?:string[];instance?:string;selectedMapping?:string}){
 const view=C.views.find(v=>v.id===id)!,l=layouts.find(v=>v.id===id)!;
 const [hover,setHover]=useState<string|null>(null),[edgeHover,setEdgeHover]=useState<string|null>(null);
 if(id==='view.comparison.overview')return <ComparisonOverview instance={instance} selectedMapping={selectedMapping} highlightIds={highlightIds} onObject={onObject} onMapping={onMapping}/>;
 const highlighted=new Set(highlightIds);const comp=view.section==='comparison',edgeId=selectedEdge??edgeHover,chosen=view.edges.find(e=>e.id===edgeId);
 const box=(n:{x:number;y:number;width:number;height:number})=>({left:n.x/l.width*100+'%',top:n.y/l.height*100+'%',width:n.width/l.width*100+'%',height:n.height/l.height*100+'%'});
 return <figure className={'architecture '+(comp?'comparison-graph':'')} data-view-id={id}>
 <div className="figure-heading"><strong>{view.title}</strong><span>{view.object_ids.length} 个对象 · {view.edges.length} 条{comp?'代表性对应':'源视图关系'}</span></div>
 {comp&&<div className="comparison-column-labels"><span>论文功能职责</span><span>风行·天枢系统软件职责</span></div>}
 <div className="diagram" style={{aspectRatio:`${l.width}/${l.height}`}}>
 {(l.groups??[]).map((g,i)=><div key={g.id??i} className="graph-group" data-graph-object={g.id} style={box(g)}>{g.id?<button data-reader-focus={'graph-group:'+instance+':'+id+':'+g.id} onClick={()=>onObject(g.id!)}>{g.title}</button>:<span>{g.title}</span>}</div>)}
 <svg viewBox={`0 0 ${l.width} ${l.height}`} aria-label={view.title+'连线'}>
 <defs><marker id={'arrow-'+instance+'-'+id} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0 L10 5 L0 10Z" fill="#8497b6"/></marker></defs>
 {l.edges.map((edge,index)=>{const e=view.edges.find(x=>x.id===edge.id)!,active=chosen?chosen.id===e.id:!hover||e.from_id===hover||e.to_id===hover;
 const d=edge.points.map((p,i)=>(i?'L':'M')+p.x+' '+p.y).join(' '),open=()=>e.mapping_id?onMapping(e.mapping_id):onEdge(e.id);
 const [a,b]=edge.points.slice(1).map((p,i)=>[edge.points[i],p]).sort((a,b)=>Math.hypot(b[1].x-b[0].x,b[1].y-b[0].y)-Math.hypot(a[1].x-a[0].x,a[1].y-a[0].y))[0],label={x:(a.x+b.x)/2,y:(a.y+b.y)/2};
 return <g key={e.id}>
 <path data-source-edge={e.id} d={d} className={'graph-edge '+(comp||e.relation==='conceptual_correspondence'?'conceptual':e.relation==='feedback'?'feedback':'')+(active?'':' dimmed')+(chosen?.id===e.id?' selected':'')} markerEnd={comp?undefined:'url(#arrow-'+instance+'-'+id+')'}/>
 <path d={d} className="graph-edge-hit" role="button" tabIndex={0} aria-label={'查阅连线：'+e.label+'；'+name(e.from_id)+' 至 '+name(e.to_id)} data-reader-focus={'graph-edge:'+instance+':'+id+':'+e.id} onMouseEnter={()=>setEdgeHover(e.id)} onMouseLeave={()=>setEdgeHover(null)} onFocus={()=>setEdgeHover(e.id)} onBlur={()=>setEdgeHover(null)} onClick={open} onKeyDown={event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();open();}}}><title>{e.label}</title></path>
 <g className="edge-number" transform={`translate(${label.x} ${label.y})`}><circle r="9"/><text textAnchor="middle" dominantBaseline="central">{index+1}</text></g>
 </g>;})}</svg>
 {l.nodes.map(n=>{const o=objects.get(n.id)!,group=o.object_kind==='external_actor'?'外部参与者':o.section==='paper'?'论文功能职责':(o.id.startsWith('impl.system')||o.id.startsWith('impl.harness'))?'SystemApp':o.id.startsWith('impl.robot')?'RobotApp':'软件职责';return <button key={n.id} className={'graph-node '+o.section+' '+(comp?'mapping-node':'')+(chosen&&(n.id===chosen.from_id||n.id===chosen.to_id)?' edge-neighbor':'')+(highlighted.has(n.id)?' lesson-highlight':'')} style={box(n)} data-graph-object={n.id} data-reader-focus={'graph-object:'+instance+':'+id+':'+n.id} onMouseEnter={()=>setHover(n.id)} onMouseLeave={()=>setHover(null)} onFocus={()=>setHover(n.id)} onBlur={()=>setHover(null)} onClick={()=>onObject(n.id)}><strong>{name(n.id)}</strong><small>{name(n.id)!==o.title?o.title:group}</small></button>;})}
 </div>
 <figcaption className="figure-caption"><span className="legend"><i className={comp?'mapping':''}/>{comp?'紫色点线是职责对应，点击读完整记录':'实线表达请求、调用或数据关系，虚线是反馈；点和线都可查阅'}</span>{comp?<span>完整46条关系见对应目录，无连线对象仍保留</span>:<span>源码与功能图不证明本轮机器人运行通过</span>}</figcaption>
 {id.startsWith('view.impl.h02-')&&<p className="reading-note">{view.scope_note} 点划线表示职责或教学对应，不是实际调用。</p>}{!comp&&<div className="edge-contracts"><span>沿编号查阅调用与反馈</span>{view.edges.map((e,i)=><button key={e.id} data-reader-focus={'graph-interface:'+instance+':'+id+':'+e.id} onClick={()=>onEdge(e.id)}><b>{i+1}</b> {e.label}</button>)}</div>}
 {comp&&<div className="graph-record-links">{[...new Set(view.edges.map(e=>e.mapping_id!))].map(mid=><button key={mid} data-reader-focus={'graph-mapping:'+instance+':'+id+':'+mid} onClick={()=>onMapping(mid)}>{C.mappings.find(m=>m.id===mid)!.title}</button>)}</div>}
 </figure>;
}
