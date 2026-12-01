import {C,objects,roles,name,relationName} from '../data';import type {ArchObject} from '../types';
const plainIO:Record<string,[string,string]>={
 'paper.s2':['用户意图、当前上下文、可用能力与执行反馈','下一步决定、能力选择、调用参数及后续计划'],
 'paper.s1':['S2委托的具体目标和能力合同允许的参数','执行状态、目标相关观测与证据，以及向本体控制层交付的目标'],
 'paper.s0':['允许的本体控制目标与本地状态反馈','本体控制输出、状态反馈与约束下的执行结果'],
 'paper.s2.harness':['任务、观测、本体信息、模型提议与已有进展','供模型使用的上下文、工具合同、计划、记忆与效果判断'],
 'paper.s2.foundation-model':['Harness组织的上下文、目标及可调用能力描述','下一步决定或行动提议；仍需经调用、执行与验证'],
 'paper.s2.context':['任务目标、当前观测、本体信息与已有进展','供本次决定使用的上下文'],
 'paper.s2.tool-interface':['能力选择和具体合同允许的参数','调用状态、可用观测与目标相关证据'],
 'paper.s2.planner':['任务目标、依赖、当前状态和执行反馈','计划、进度和后续行动安排'],
 'paper.s2.memory':['可保存的经验、检索请求和当前任务信息','有来源且适用于当前任务的记忆记录'],
 'paper.s2.verifier':['任务目标条件与目标相关证据','效果判断及供后续决定使用的反馈']};

export function semanticIO(o:ArchObject):{input:string;output:string}|null{const r=roles.get(o.id);if(r)return {input:r.input,output:r.output};const p=plainIO[o.id];if(p)return {input:p[0],output:p[1]};return null;}
export function SemanticIO({input,output}:{input:string;output:string}){return <div className="semantic-io"><article><small>输入</small><p>{input}</p></article><article><small>输出</small><p>{output}</p></article></div>;}
function IndexTitle({title,summary}:{title:string;summary:string;tag:string}){return <header className="reader-title"><h2>{title}</h2><p>{summary}</p></header>;}
export function MappingIndex({onPage,q,relation,onFilter}:{onPage:(id:string)=>void;q:string;relation:string;onFilter:(q:string,r?:string)=>void}){const found=C.mappings.filter(m=>(relation==='all'||m.relation===relation)&&[m.title,m.rationale,m.id,...m.from_ids.map(name),...m.to_ids.map(name)].join(' ').toLowerCase().includes(q.toLowerCase()));return <><IndexTitle tag="完整对应 / 横向查阅" title="完整46条论文与代码对应" summary="比较职责、输入输出、执行和验证责任；点击记录，在同一浮窗查阅全部成员、已覆盖/未覆盖和两侧来源。"/><div className="mapping-filter"><label htmlFor="mapping-query">查找概念或记录<input id="mapping-query" value={q} onChange={e=>onFilter(e.target.value,relation)}/></label><label htmlFor="mapping-relation">关系类型<select id="mapping-relation" value={relation} onChange={e=>onFilter(q,e.target.value)}><option value="all">全部关系类型</option>{Object.entries(relationName).map(([k,v])=><option key={k} value={k}>{v}</option>)}</select></label><span>{found.length} / 46 条</span></div><div className="mapping-list">{found.map(m=><button key={m.id} className="mapping-record" data-reader-focus={'mapping:'+m.id} onClick={()=>onPage('mapping:'+m.id)}><span className={'badge '+m.relation}>{relationName[m.relation]}</span><h3>{m.title.replace('W02样例：','')}</h3><p>{m.rationale}</p><small>{m.from_ids.length} 个论文对象 · {m.to_ids.length} 个实现对象</small></button>)}</div></>;}
export function InterfaceIndex({onPage,q,onFilter}:{onPage:(id:string)=>void;q:string;onFilter:(q:string)=>void}){const found=C.interfaces.filter(o=>(o.title+' '+o.id+' '+objects.get(o.owner_id!)!.title).toLowerCase().includes(q.toLowerCase()));return <><IndexTitle tag="完整查阅 / 按所属模块组织" title={C.interfaces.length+"个论文与代码接口"} summary="图、章节和模块引用同一份接口定义；这里按唯一记录搜索，点击查看所属模块、调用双方、输入输出及来源。"/><label className="index-query">查找接口或所属模块<input value={q} onChange={e=>onFilter(e.target.value)}/></label><p>{found.length} / {C.interfaces.length} 个接口</p><div className="interface-rows">{found.map(o=><button key={o.id} data-reader-focus={'index-object:'+o.id} onClick={()=>onPage('object:'+o.id)}><strong>{o.title}</strong><p>{o.summary}</p><small>所属：{objects.get(o.owner_id!)!.title} · {o.contract!.version}</small></button>)}</div></>;}
