export const SNAPSHOT='snapshot.main-f08a69fee829.paper-v1';
export const PREVIOUS_SNAPSHOT='snapshot.main-f49ff2d9d495.paper-v1';
export function archiveAddress(href:string):string|null{
 const current=new URL(href);
 if(current.pathname.includes('/versions/'+PREVIOUS_SNAPSHOT+'/'))return null;
 if(new URLSearchParams(current.hash.split('?')[1]).get('v')!==PREVIOUS_SNAPSHOT)return null;
 const archive=new URL('./versions/'+PREVIOUS_SNAPSHOT+'/',current);
 archive.hash=current.hash;
 return archive.href;
}
export const SECTIONS=['paper-overview','harness','paper-execution','implementation-overview','web','system','robot','robot-task','capabilities','body','hal-sal','simulation','feedback','deployment','comparison','mapping-records','interface-index','optimization','walkthrough'] as const;
export type Section=typeof SECTIONS[number];
export type Focus={kind:'object'|'mapping'|'chapter'|'view'|'group'|'edge'|'lookup'|'source';id:string};
export type Detail={kind:'fields'|'sources'}|{kind:'wire';wire:string};
export type Route={section:Section;snapshot:string;focus?:Focus;detail?:Detail;query?:string;relation?:string;anchor?:string;compare?:string;member?:string;flow?:string;step?:string;stop?:string;search?:string;searchKind?:string};
export function formatRoute(route:Route):string{
 const query=new URLSearchParams({v:route.snapshot});if(route.anchor!==undefined)query.set('anchor',route.anchor);if(route.query!==undefined)query.set('q',route.query);if(route.relation!==undefined)query.set('relation',route.relation);for(const key of ['compare','member','flow','step','stop','search','searchKind'] as const)if(route[key]!==undefined)query.set(key,route[key]!);if(route.focus)query.set(route.focus.kind,route.focus.id);if(route.detail){query.set('detail',route.detail.kind);if(route.detail.kind==='wire')query.set('wire',route.detail.wire);}
 return '#/read/'+route.section+'?'+query.toString();
}
export function parseRoute(hash:string):{ok:true;route:Route}|{ok:false;error:string}{
 if(hash==='')return {ok:true,route:{section:'paper-overview',snapshot:SNAPSHOT}};
 const [path,search]=hash.split('?');const section=path.replace('#/read/','');const q=new URLSearchParams(search);
 if(!path.startsWith('#/read/')||!SECTIONS.includes(section as Section))return {ok:false,error:'这个阅读章节尚未收录。'};
 if(q.get('v')!==SNAPSHOT)return {ok:false,error:'这个版本尚未收录；链接没有被替换为其他版本。'};
 const focuses=(['object','mapping','chapter','view','group','edge','lookup','source'] as const).filter(k=>q.has(k));
 if(focuses.length>1)return {ok:false,error:'一个阅读链接只能选择一个正文对象。'};
 const route:Route={section:section as Section,snapshot:SNAPSHOT};
 if(focuses.length){const kind=focuses[0];route.focus={kind,id:q.get(kind)!};}
 if(q.has('detail')){const kind=q.get('detail');if(kind==='fields'||kind==='sources')route.detail={kind};else if(kind==='wire'&&q.get('wire'))route.detail={kind,wire:q.get('wire')!};else return {ok:false,error:'这个详情类型尚未收录。'};}
 if(q.has('anchor'))route.anchor=q.get('anchor')!;if(q.has('q'))route.query=q.get('q')!;if(q.has('relation')){const relation=q.get('relation')!;if(!['responsibility_correspondence','partial_correspondence','no_correspondence_in_reviewed_scope','not_reviewed'].includes(relation))return {ok:false,error:'这个对应关系类型尚未收录。'};route.relation=relation;}
 for(const key of ['compare','member','flow','step','stop','search','searchKind'] as const)if(q.has(key))route[key]=q.get(key)!;
 if(route.searchKind&&!['all','module','interface','chapter','view','mapping','flow','step','source'].includes(route.searchKind))return {ok:false,error:'这个搜索类型尚未收录。'};
 return {ok:true,route};
}
export function clearDetail(route:Route):Route{const {detail,...main}=route;return main;}

export function clearPopup(route:Route):Route{const {focus,detail,...reading}=route;return reading;}
export function withPopup(route:Route,focus:Focus):Route{const {detail,...reading}=route;return {...reading,focus};}
