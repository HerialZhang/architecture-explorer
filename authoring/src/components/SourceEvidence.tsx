import {sources,sourceShots} from '../data';
export function SourceList({ids,onSource}:{ids:string[];onSource:(id:string)=>void}){
 return <div className="source-gallery">{[...new Set(ids)].map(id=>{const s=sources.get(id)!,shot=sourceShots.get(id)!;return <article className="source-image-card" key={id}>
  <h3>{s.title}</h3><small>{s.kind!=='code'?(s.kind==='paper'?'论文 ':'补充研究 ')+s.version+' · '+s.anchor:'源码 '+s.version.slice(0,12)+(s.line_range?' · L'+s.line_range.join('–'):'')}</small>
  <button className="source-thumbnail" data-reader-focus={'source-shot:'+id} onClick={()=>onSource(id)} aria-label={'放大依据截图：'+s.title}><img src={'./'+shot.public_path} width={shot.width} height={shot.height} loading="lazy" decoding="async" alt={s.title+'，固定归档节选截图'}/><span>放大截图</span></button>
  <p className="source-excerpt">{shot.excerpt}</p><code className="source-address">{s.url}</code>
 </article>;})}</div>;
}
export function SourcePreview({ids,onSource}:{ids:string[];onSource:(id:string)=>void}){
 if(ids.length>1)return <><span className="badge">所选内容的依据 · {ids.length}项</span><h2 id="detail-title">依据截图</h2><SourceList ids={ids} onSource={onSource}/></>;
 const s=sources.get(ids[0])!,shot=sourceShots.get(s.id)!;
 return <><span className="badge">固定归档节选 · {s.kind==='code'?'源码':s.kind==='paper'?'论文原文':'补充研究原文'}</span><h2 id="detail-title">{s.title}</h2><p>版本：{s.version}。{shot.excerpt}</p><p className="popup-scope">这是固定本机资料节选页的真实截图，不是远端网站的当前画面，也不证明机器人运行通过。</p><img className="source-full-image" src={'./'+shot.public_path} width={shot.width} height={shot.height} alt={s.title+'的固定资料节选截图'}/><h3>原始地址（纯文本）</h3><code className="source-address">{s.url}</code><small className="source-hash">原始资料SHA256：{shot.source_sha256}</small></>;
}
