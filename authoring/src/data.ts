import generated from './generated/content.json';
import type {Catalog,Layout} from './types';
export const C=generated.catalog as unknown as Catalog;
export const versionIndex=generated.versions;
export const layouts=generated.layouts as Layout[];
export const guide=generated.guide;
export const objects=new Map([...C.modules,...C.interfaces].map(o=>[o.id,o]));
export const sources=new Map(C.sources.map(s=>[s.id,s]));
export const mappings=new Map(C.mappings.map(m=>[m.id,m]));
export const edges=new Map(C.views.flatMap(v=>v.edges.map(e=>[e.id,{...e,view_id:v.id}] as const)));
export const chapterHtml=new Map(generated.chapters.map(c=>[c.id,c.html]));
export const roles=new Map(guide.roles.map(r=>[r.id,r]));
export const name=(id:string)=>roles.get(id)?.name??objects.get(id)!.title;
export const related=(id:string)=>C.mappings.filter(m=>m.from_ids.includes(id)||m.to_ids.includes(id));
export const relationName:Record<string,string>={responsibility_correspondence:'职责对应',partial_correspondence:'部分对应',no_correspondence_in_reviewed_scope:'核对范围内未找到对应',not_reviewed:'尚未核对'};
export const pages=generated.navigation as import('./types').ReadingPage[];
export const pageMap=new Map(pages.map(p=>[p.id,p]));
export const childrenOf=(id:string)=>pages.filter(p=>p.parent===id);
export const ancestry=(id:string):import('./types').ReadingPage[]=>{const p=pageMap.get(id)!;return p.parent?[...ancestry(p.parent),p]:[p];};

export const book={...generated.book,objectAnchors:generated.book.objectAnchors as Record<string,string>};

export const lessons=generated.lessons as unknown as import('./types').LessonFlow[];
export const teaching=generated.teaching;
export const searchIndex=generated.searchDocuments as import('./lib/search').SearchDocument[];
export const sourceShots=new Map(generated.sourceScreens.entries.map(s=>[s.source_id,s]));

export const comparisonLanes=generated.comparisonLanes as {lanes:(import('./types').Layout&{mapping_id:string})[];isolated:string[]};
