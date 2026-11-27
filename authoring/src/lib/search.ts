export type SearchKind='module'|'interface'|'chapter'|'view'|'mapping'|'flow'|'step'|'source';
export type SearchDocument={id:string;kind:SearchKind;ref:string;snapshot_id:string;title:string;location:string;text:string;aliases:string[];anchor:string;flow_id?:string;step_id?:string};
const compact=(text:string)=>text.normalize('NFKC').toLocaleLowerCase().replace(/\s+/g,'');
export function searchDocuments(documents:SearchDocument[],query:string,snapshot:string,kind:string='all'){
 const tokens=query.trim().split(/\s+/).map(compact).filter(Boolean);if(!tokens.length)return [];
 const phrase=compact(query);
 return documents.filter(d=>d.snapshot_id===snapshot&&(kind==='all'||d.kind===kind)).map(d=>{
  const title=compact(d.title),aliases=compact(d.aliases.join(' ')),body=compact(d.text),text=title+aliases+body;
  const matched=tokens.every(t=>text.includes(t));
  const score=title===phrase?100:title.includes(phrase)?70:aliases.includes(phrase)?50:tokens.filter(t=>title.includes(t)).length*10;
  return {...d,matched,score};
 }).filter(d=>d.matched).sort((a,b)=>b.score-a.score||a.id.localeCompare(b.id,'zh-CN'));
}
