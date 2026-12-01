import {useEffect,useLayoutEffect,useRef,useState} from 'react';
import {C,book,objects,mappings,pageMap,edges,sources as sourceMap,lessons,teaching} from './data';
import {Continuous} from './components/Continuous';
import {ObjectSummary,MappingSummary,GroupSummary,EdgeSummary} from './components/Popup';
import {DetailDialog} from './components/Details';
import {Diagram} from './components/Diagram';
import {SourcePreview} from './components/SourceEvidence';
import {SearchDialog} from './components/SearchDialog';
import {selectMapping,selectStep} from './lib/learning';
import {parseRoute,formatRoute,clearDetail,clearPopup,withPopup,SNAPSHOT,PREVIOUS_SNAPSHOT,archiveAddress} from './lib/route';
import type {Route,Focus,Detail,Section} from './lib/route';
import type {SearchDocument} from './lib/search';

type Entry={url:string;depth:number;y:number;dialogY:number;focus:string|null;opener:string|null;previous:string|null};
function entryHere():Entry{
 const entry=history.state?.scrollReader as Entry|undefined;
 return entry?.url===location.hash?entry:{url:location.hash,depth:0,y:0,dialogY:0,focus:null,opener:null,previous:null};
}
function rememberPosition(){
 const entry=history.state?.scrollReader as Entry|undefined;
 if(entry?.url===location.hash)history.replaceState({...history.state,scrollReader:{...entry,y:scrollY,dialogY:document.querySelector('dialog')?.scrollTop??0}},'');
}
function sectionFor(anchor:string):Section{
 if(anchor.startsWith('chapter.research.'))return 'optimization';
 if(anchor.startsWith('chapter.paper')||anchor.startsWith('object:paper')||anchor.startsWith('reference:paper')||anchor.startsWith('view:view.paper')||anchor==='paper-overview')return 'paper-overview';
 if(['comparison','mapping-records','interface-index','optimization','walkthrough'].includes(anchor))return anchor as Section;
 return 'implementation-overview';
}

export default function App(){
 const [nav,setNav]=useState(()=>({parsed:parseRoute(location.hash),entry:entryHere(),action:'initial',saved:Boolean(history.state?.scrollReader)}));
 const [active,setActive]=useState('paper-overview'),[copied,setCopied]=useState(false);
 const lastUrl=useRef(location.hash),route=nav.parsed.ok?nav.parsed.route:undefined,f=route?.focus;
 const isPopup=Boolean(route?.detail||f&&(['object','mapping','group','edge','lookup','source'].includes(f.kind)||f.kind==='view'&&book.supplementViews.includes(f.id)));
 const knownFocus=!f||f.kind==='group'&&pageMap.has('section:'+f.id)||f.kind==='object'&&objects.has(f.id)||f.kind==='mapping'&&mappings.has(f.id)||f.kind==='edge'&&edges.has(f.id)||f.kind==='chapter'&&C.chapters.some(c=>c.id===f.id)||f.kind==='view'&&C.views.some(v=>v.id===f.id)||f.kind==='lookup'&&f.id==='all'||f.kind==='source'&&f.id.split('|').every(id=>sourceMap.has(id));
 const compared=route?.compare?mappings.get(route.compare):undefined;
 const selectedFlow=route?.flow?lessons.find(l=>l.id===route.flow):undefined;
 const error=!nav.parsed.ok?nav.parsed.error:!knownFocus?'这个内容尚未收录。':
  route?.anchor&&!book.anchors.includes(route.anchor)?'这个正文位置尚未收录。':
  route?.compare&&!compared?'这条对应记录尚未收录。':
  route?.member&&(!compared||![...compared.from_ids,...compared.to_ids].includes(route.member))?'所选对象不属于这条对应记录。':
  route?.flow&&!selectedFlow?'这个教学流程尚未收录。':
  route?.step&&(!selectedFlow||!selectedFlow.steps.some(s=>s.id===route.step))?'这个步骤不属于指定教学流程。':
  route?.stop&&!teaching.route.stops.some(s=>s.id===route.stop)?'这个教学站点尚未收录。':null;
 function locate(r:Route):string{
  if(r.anchor)return r.anchor;
  if(r.focus?.kind==='chapter')return r.focus.id;
  if(r.focus?.kind==='view')return book.inlineViews.includes(r.focus.id)?'view:'+r.focus.id:'interface-index';
  if(r.focus?.kind==='edge'){const view=edges.get(r.focus.id)!.view_id;return book.inlineViews.includes(view)?'view:'+view:'interface-index';}
  if(r.focus?.kind==='object')return book.objectAnchors[r.focus.id];
  if(r.compare)return 'comparison';if(r.flow)return 'walkthrough';
  if(r.focus?.kind==='mapping')return 'mapping-records';
  return book.aliases[r.section];
 }
 useEffect(()=>{
  const previous=history.scrollRestoration;history.scrollRestoration='manual';
  const pop=()=>{const archive=archiveAddress(location.href);if(archive){location.replace(archive);return;}if(lastUrl.current===location.hash)return;lastUrl.current=location.hash;setNav({parsed:parseRoute(location.hash),entry:entryHere(),action:'restore',saved:Boolean(history.state?.scrollReader)});};
  window.addEventListener('popstate',pop);window.addEventListener('hashchange',pop);window.addEventListener('scroll',rememberPosition,{passive:true});
  return()=>{window.removeEventListener('popstate',pop);window.removeEventListener('hashchange',pop);window.removeEventListener('scroll',rememberPosition);history.scrollRestoration=previous;};
 },[]);
 useLayoutEffect(()=>{
  history.replaceState({...history.state,scrollReader:nav.entry},'');if(error)return;
  if(nav.action==='anchor'||!nav.saved)document.getElementById(locate(route!))!.scrollIntoView({block:'start'});else window.scrollTo(0,nav.entry.y);
  if(!isPopup){const token=nav.action==='close'?nav.entry.opener:nav.entry.focus;const target=token?document.querySelector<HTMLElement>('[data-reader-focus="'+CSS.escape(token)+'"]'):null;target?.focus({preventScroll:true});}
 },[nav]);
 useEffect(()=>{
  if(error)return;let frame=0;
  const update=()=>{frame=0;const sections=[...document.querySelectorAll<HTMLElement>('[data-reading-anchor]')];const current=sections.filter(e=>e.getBoundingClientRect().top<=180).at(-1);if(current)setActive(current.id);};
  const scroll=()=>{if(!frame)frame=requestAnimationFrame(update);};update();window.addEventListener('scroll',scroll,{passive:true});
  return()=>{window.removeEventListener('scroll',scroll);cancelAnimationFrame(frame);};
 },[error]);
 useEffect(()=>setCopied(false),[nav]);
 function navigate(next:Route,action='popup',replace=false){
  const url=formatRoute(next);
  if(url===location.hash){if(action==='anchor')document.getElementById(locate(next))!.scrollIntoView({block:'start'});return;}
  const old=entryHere(),focus=(document.activeElement as HTMLElement)?.dataset.readerFocus??null;
  history.replaceState({...history.state,scrollReader:{...old,y:scrollY,dialogY:document.querySelector('dialog')?.scrollTop??0,focus}},'');
  const entry:Entry={url,depth:replace?old.depth:old.depth+1,y:scrollY,dialogY:0,focus:null,opener:isPopup?old.opener:focus,previous:replace?old.previous:location.hash};
  if(replace)history.replaceState({scrollReader:entry},'',url);else history.pushState({scrollReader:entry},'',url);
  lastUrl.current=url;setNav({parsed:parseRoute(url),entry,action,saved:true});
 }
 const jump=(anchor:string)=>navigate({...clearPopup(route!),section:sectionFor(anchor),anchor},'anchor');
 const open=(focus:Focus)=>navigate(withPopup({...route!,anchor:active},focus));
 function reference(id:string){
  const split=id.indexOf(':'),kind=id.slice(0,split),target=id.slice(split+1);
  if(kind==='section')jump(book.aliases[target as Section]);
  else if(kind==='chapter')jump(target);
  else if(kind==='view'&&book.inlineViews.includes(target))jump('view:'+target);
  else open({kind:kind as Focus['kind'],id:target});
 }
 const detail=(d:Detail)=>navigate({...route!,detail:d});
 const close=()=>navigate(clearPopup(route!),'close');
 function back(){
  const previous=nav.entry.previous?parseRoute(nav.entry.previous):null;
  if(previous?.ok&&(previous.route.detail||previous.route.focus&&['object','mapping','view','group','edge','lookup','source'].includes(previous.route.focus.kind)))history.back();
  else if(route?.detail?.kind==='wire')detail({kind:'fields'});
  else if(route?.detail)navigate(clearDetail(route!));else close();
 }
 const showSources=(focus:Focus)=>navigate({...withPopup({...route!,anchor:active},focus),detail:{kind:'sources'}});
 const sourceIds=(ids:string[])=>open({kind:'source',id:ids.join('|')});
 function filter(section:'mapping-records'|'interface-index',query:string,relation='all'){
  const next={...clearPopup(route!),section,anchor:section};
  if(query)next.query=query;else delete next.query;if(relation!=='all')next.relation=relation;else delete next.relation;
  navigate(next,'filter',true);
 }
 function compare(id:string,member?:string){
  const next={...clearPopup(route!),section:'comparison' as Section,anchor:'comparison',compare:id};
  if(member)next.member=member;else delete next.member;
  navigate(next,isPopup?'anchor':'selection');
 }
 const chooseStep=(flow:string,step:string)=>navigate({...clearPopup(route!),section:'walkthrough',anchor:'walkthrough',flow,step},'selection');
 const chooseStop=(stop:string)=>navigate({...clearPopup(route!),section:'walkthrough',anchor:'walkthrough',stop},'selection');
 const lookup=(query:string,kind:string)=>navigate({...withPopup({...route!,anchor:route!.anchor??active},{kind:'lookup',id:'all'}),search:query,searchKind:kind},'filter',true);
 function visit(result:SearchDocument){
  const next={...clearPopup(route!),section:sectionFor(result.anchor),anchor:result.anchor};
  if(result.kind==='flow'||result.kind==='step'){next.flow=result.flow_id!;next.step=result.step_id!;}
  else if(result.kind==='mapping'){next.compare=result.ref;delete next.member;}
  else if(result.kind==='source')next.focus={kind:'source',id:result.ref};
  else if(result.kind==='module'||result.kind==='interface')next.focus={kind:'object',id:result.ref};
  else if(result.kind==='view'&&book.supplementViews.includes(result.ref))next.focus={kind:'view',id:result.ref};
  navigate(next,'anchor');
 }
 if(error)return <main className="standalone-error"><h1>这个链接需要核对</h1><p>{error}</p><button className="primary-action" onClick={()=>navigate({section:'paper-overview',snapshot:SNAPSHOT},'anchor')}>主动打开已固定的论文与代码版本</button></main>;
 const lesson=selectStep(lessons,route!.flow??'flow.impl.goal-to-result',route!.step);
 const highlightIds=route!.anchor==='walkthrough'?[...lesson.step.object_ids,...lesson.step.interface_ids]:compared?selectMapping(compared,route!.member).highlightedIds:[];
 const object=f?.kind==='object'?objects.get(f.id):undefined;
 const refs=object?.source_refs??(f?.kind==='group'?C.chapters.find(ch=>ch.id===book.aliases[f.id as Section])?.source_refs??[]:f?.kind==='edge'?edges.get(f.id)!.source_refs:f?.kind==='mapping'?mappings.get(f.id)!.source_refs:f?.kind==='chapter'?C.chapters.find(ch=>ch.id===f.id)!.source_refs:f?.kind==='view'?C.views.find(v=>v.id===f.id)!.edges.flatMap(e=>e.source_refs):f?.kind==='source'?f.id.split('|'):[]);
 const summary=!isPopup?null:
  f?.kind==='lookup'?<SearchDialog query={route!.search??''} kind={route!.searchKind??'all'} onQuery={lookup} onResult={visit}/>:f?.kind==='source'?<SourcePreview ids={f.id.split('|')} onSource={id=>sourceIds([id])}/>:f?.kind==='edge'?<EdgeSummary id={f.id} onObject={id=>open({kind:'object',id})} onSources={()=>detail({kind:'sources'})}/>:f?.kind==='group'?<GroupSummary id={f.id} onLocate={()=>jump(book.aliases[f.id as Section])} onSources={()=>detail({kind:'sources'})}/>:f?.kind==='object'?<ObjectSummary id={f.id} onObject={id=>open({kind:'object',id})} onMapping={id=>open({kind:'mapping',id})} onFields={()=>detail({kind:'fields'})} onSources={()=>detail({kind:'sources'})} onLocate={()=>jump(book.objectAnchors[f.id])}/>:f?.kind==='mapping'?<MappingSummary id={f.id} onObject={id=>open({kind:'object',id})} onSources={()=>detail({kind:'sources'})} onCompare={()=>compare(f.id)}/>:f?.kind==='view'?<><h2 id="detail-title">{C.views.find(v=>v.id===f.id)!.title}</h2><Diagram id={f.id} instance="supplement" onEdge={id=>open({kind:'edge',id})} onObject={id=>open({kind:'object',id})} onMapping={id=>open({kind:'mapping',id})}/><p>{C.views.find(v=>v.id===f.id)!.scope_note}</p></>:null;
 const link=(anchor:string,title:string,className='')=><a href={formatRoute({section:sectionFor(anchor),snapshot:SNAPSHOT,anchor})} className={className} data-reader-focus={'toc:'+anchor} onClick={e=>{e.preventDefault();jump(anchor);}}>{title}</a>;
 type Toc=typeof book.toc[number];const tree=(items:Toc[])=><ul>{items.map(item=><li key={item.anchor+item.title}>{link(item.anchor,item.title,active===item.anchor?'active':'')}{item.children.length>0&&tree(item.children)}</li>)}</ul>;
 const activePaper=active.startsWith('chapter.paper')||active==='paper-overview';
 const activeOptimization=active==='optimization'||active.startsWith('chapter.research.');
 const shareRoute=isPopup?{...route!}:{...route!,section:sectionFor(active),anchor:active};if(shareRoute.anchor==='walkthrough'&&!shareRoute.flow){shareRoute.flow=lesson.flow.id;shareRoute.step=lesson.step.id;}
 const shareUrl=new URL(formatRoute(shareRoute),location.href).href;
 return <><header className="topbar"><div className="topbar-inner"><a className="brand" href={formatRoute({section:'paper-overview',snapshot:SNAPSHOT})} onClick={e=>{e.preventDefault();jump('paper-overview');}}><span className="brand-mark">⌘</span><span>具身架构图谱<small>AGENTIC ROBOTICS ATLAS</small></span></a><nav aria-label="主要部分">{link('paper-overview','论文架构',activePaper?'active':'')}{link('implementation-overview','风行·天枢系统',!activePaper&&!activeOptimization?'active':'')}{link('optimization','架构优化 · 研究',activeOptimization?'active':'')}</nav><span className="edition">论文v1 · main {C.sources.find(s=>s.kind==='code')!.version.slice(0,12)}</span><a className="version-link" data-reader-focus="previous-version" href={'./versions/'+PREVIOUS_SNAPSHOT+'/'+formatRoute({...route!,snapshot:PREVIOUS_SNAPSHOT,focus:undefined,detail:undefined,anchor:undefined,compare:undefined,member:undefined,flow:undefined,step:undefined,stop:undefined})}>旧版 f49</a><div className="reading-tools"><button data-reader-focus="open-global-search" onClick={()=>open({kind:'lookup',id:'all'})}>搜索</button><button data-reader-focus="copy-reading-link" onClick={()=>{navigator.clipboard.writeText(shareUrl).then(()=>setCopied(true));}}>{copied?'已复制':'复制链接'}</button><span className="copy-status" aria-live="polite">{copied?'当前版本与位置已写入链接':''}</span></div></div></header>
 <div className="reading-layout continuous-layout"><aside className="sidebar"><div className="sidebar-sticky"><div className="toc-label">阅读目录 · 点击定位</div><nav className="fixed-book-toc" aria-label="完整阅读目录">{tree(book.toc)}</nav><div className="sidebar-foot"><span>{C.chapters.length}章 · {C.interfaces.length}接口 · {C.mappings.length}条对应</span><span>固定版本 · 教学与运行分别说明</span></div></div></aside><main className="continuous-main"><Continuous route={route!} highlightIds={highlightIds} onReference={reference} onSources={showSources} onSourceIds={sourceIds} onFilter={filter} onCompare={compare} onStep={chooseStep} onStop={chooseStop} onJump={jump}/></main></div>
 <DetailDialog detail={route!.detail} focusKey={isPopup?f?.kind+':'+f?.id:undefined} summary={summary} wide={f?.kind==='view'||f?.kind==='source'} object={object} sourceIds={refs} onClose={close} onBack={back} onDetail={detail} restoreY={nav.entry.dialogY} restoreFocus={nav.entry.focus} onScroll={rememberPosition} onSource={id=>sourceIds([id])}/><footer><span>连续阅读 · 固定来源 · 优化提案0项</span><span>论文2611.18359v1 · 源码{C.sources.find(s=>s.kind==='code')!.version.slice(0,12)} · 当前运行未复验</span></footer></>;
}
