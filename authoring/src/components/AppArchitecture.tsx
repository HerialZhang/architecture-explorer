import {guide,name} from '../data';
export function AppArchitecture({kind,onObject}:{kind:'system'|'robot';onObject:(id:string)=>void}){
 const app=guide.app_maps[kind];
 return <figure className="app-architecture" data-app-map={kind}>
  <header><span className="eyebrow">职责分区 · 工程解释</span><h3>{app.title}</h3><p>{app.note}</p></header>
  <div className="app-boundary"><div><small>整体输入</small><p>{app.input}</p></div><div><small>整体输出</small><p>{app.output}</p></div></div>
  <div className="app-areas">{app.areas.map(area=><section key={area.title}><h4>{area.title}</h4><p>{area.description}</p><div>{area.objects.map(id=><button className="object-pill" data-reader-focus={'app-map:'+kind+':'+id} key={id} onClick={()=>onObject(id)}>{name(id)}</button>)}</div></section>)}</div>
  <figcaption>分区表示职责归属；模块可点击查阅。谁调用谁、输入输出与反馈沿下面的源码调用图和正文继续读。</figcaption>
 </figure>;
}
