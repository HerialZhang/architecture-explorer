import {marked} from 'marked';
export function renderChapter(markdown,c,chapterId='chapter'){
 const objects=[...c.modules,...c.interfaces],byUrl=new Map();for(const s of c.sources){const list=byUrl.get(s.url)??[];list.push(s.id);byUrl.set(s.url,list);}
 let md=markdown.replace(/<!--[^]*?-->/g,'');
 md=md.replace(/\[([^\]]+)\]\(interfaces.md#([^\)]+)\)/g,(_,title,anchor)=>{const obj=objects.find(o=>o.id.replaceAll('.','-')===anchor);return `[${title}](#object:${obj.id})`;});
 md=md.replace(/\[([^\]]+)\]\((?!https?:|#)([^\)]+)\)/g,(_,title)=>title);
 let number=0;return marked.parse(md).replace(/<a href="(https?:[^"]+)"[^>]*>([\s\S]*?)<\/a>/g,(_,url,title)=>{
  const clean=url.replaceAll('&amp;','&'),ids=byUrl.get(clean);
  return ids?`<button type="button" class="evidence-cite" data-source-id="${ids.join('|')}" data-reader-focus="evidence:${chapterId}:${number++}">▣ ${title} · 截图</button>`:`<span class="source-address">${title}（${url}）</span>`;
 });
}
