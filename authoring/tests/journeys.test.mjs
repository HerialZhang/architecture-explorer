import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {parseRoute,formatRoute,clearDetail,SNAPSHOT} from '../.local/test-build/route.js';
const catalog=JSON.parse(readFileSync(new URL('../content/catalog.json',import.meta.url)));
test('链接保留中文对象、映射、章节与固定版本',()=>{
 for(const kind of ['object','mapping','chapter','view']){
  const r={section:'comparison',snapshot:SNAPSHOT,focus:{kind,id:'中文 /?#&.stable-id'}};
  assert.deepEqual(parseRoute(formatRoute(r)),{ok:true,route:r});
 }
});
test('关闭小详情保留正文对象与固定版本',()=>{
 const r={section:'robot-task',snapshot:SNAPSHOT,focus:{kind:'object',id:'impl.robot.execute-assignment'},detail:{kind:'fields'}};
 assert.deepEqual(clearDetail(r),{section:'robot-task',snapshot:SNAPSHOT,focus:{kind:'object',id:'impl.robot.execute-assignment'}});
});
test('未收录版本、未知章节和冲突焦点不能静默降级',()=>{
 assert.equal(parseRoute('#/read/comparison?v=other').ok,false);
 assert.equal(parseRoute('#/read/nonexistent?v='+SNAPSHOT).ok,false);
 assert.equal(parseRoute('#/read/comparison?v='+SNAPSHOT+'&object=a&mapping=b').ok,false);
});
test('刷新与前后退可重建同一阅读状态',()=>{
 const routes=[{section:'paper-overview',snapshot:SNAPSHOT},{section:'comparison',snapshot:SNAPSHOT,focus:{kind:'mapping',id:'mapping.roles.s2-distribution'}},{section:'robot-task',snapshot:SNAPSHOT,focus:{kind:'object',id:'impl.robot.execute-assignment'}}];
 const history=routes.map(formatRoute);
 for(const i of [0,1,2,1,0,1])assert.deepEqual(parseRoute(history[i]),{ok:true,route:routes[i]});
});
test('完整46条关系保留独立的模型直达S0限制',()=>{
 assert.equal(catalog.mappings.length,46);
 const direct=catalog.mappings.find(m=>m.id==='mapping.paths.direct-s0');
 assert.equal(direct.relation,'no_correspondence_in_reviewed_scope');assert.equal(direct.to_ids.length,0);
 assert.equal(catalog.mappings.find(m=>m.id==='mapping.roles.s0-body-boundary').relation,'partial_correspondence');
 assert.equal(catalog.optimization_proposals.length,0);
});
test('主正文与小详情分别保留，字段和嵌套类型可独立分享',()=>{for(const detail of [{kind:'fields'},{kind:'wire',wire:'embodied_interfaces/TaskStep'},{kind:'sources'}]){const r={section:'robot',snapshot:SNAPSHOT,focus:{kind:'object',id:'impl.robot.execute-assignment'},detail};assert.deepEqual(parseRoute(formatRoute(r)),{ok:true,route:r});}});
test('返回筛选页时可由URL恢复原查询与关系类型',()=>{const r={section:'mapping-records',snapshot:SNAPSHOT,query:'模型直达S0',relation:'no_correspondence_in_reviewed_scope'};assert.deepEqual(parseRoute(formatRoute(r)),{ok:true,route:r});});
test('正文锚点和模块浮窗分别编码，浮窗切换保留正文位置',()=>{const r={section:'robot',snapshot:SNAPSHOT,anchor:'chapter.impl.04-robot',focus:{kind:'object',id:'impl.robot.ros-node'},detail:{kind:'fields'}};assert.deepEqual(parseRoute(formatRoute(r)),{ok:true,route:r});});
test('整体大块也用简短浮窗，保留原正文锚点',()=>{const r={section:'implementation-overview',snapshot:SNAPSHOT,anchor:'implementation-overview',focus:{kind:'group',id:'robot'}};assert.deepEqual(parseRoute(formatRoute(r)),{ok:true,route:r});});

test('图中内部调用边也可分享，保留正文锚点且不伪造接口',()=>{const route={section:'system',snapshot:SNAPSHOT,anchor:'chapter.impl.02-system',focus:{kind:'edge',id:'edge.impl.assign'}};assert.deepEqual(parseRoute(formatRoute(route)),{ok:true,route});});

test('对应、流程、业务站点和搜索独立编码，分享保留固定版本',()=>{const route={section:'walkthrough',snapshot:SNAPSHOT,anchor:'walkthrough',compare:'mapping.tool-interface.dispatch-chain',member:'impl.robot.capability-router',flow:'flow.impl.navigation-handoff',step:'step.impl.navigation-handoff.04',stop:'tour.hardware-left',search:'Lightning 定位',searchKind:'all',focus:{kind:'source',id:'source.code.robot-node'}};assert.deepEqual(parseRoute(formatRoute(route)),{ok:true,route});});
