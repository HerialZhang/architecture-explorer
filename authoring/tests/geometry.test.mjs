import test from 'node:test';import assert from 'node:assert/strict';import {findOverlaps,findNodeIntersections} from '../scripts/geometry.mjs';
test('不同连线局部共线也必须被发现',()=>{assert.equal(findOverlaps([{id:'a',points:[{x:0,y:0},{x:100,y:0}]},{id:'b',points:[{x:40,y:0},{x:140,y:0}]}]).length,1);});
test('相交点与相邻端点不等于共线重合',()=>{assert.equal(findOverlaps([{id:'a',points:[{x:0,y:0},{x:100,y:0}]},{id:'b',points:[{x:50,y:-20},{x:50,y:20}]},{id:'c',points:[{x:100,y:0},{x:160,y:0}]}]).length,0);});

test('连线穿过节点内部应失败，停在边界应通过',()=>{const node={id:'n',x:30,y:20,width:40,height:40};assert.equal(findNodeIntersections([{id:'through',points:[{x:0,y:40},{x:100,y:40}]}],[node]).length,1);assert.equal(findNodeIntersections([{id:'touch',points:[{x:0,y:40},{x:30,y:40}]}],[node]).length,0);});
import fs from 'node:fs';
test('整体示意的请求和反馈分开，不穿节点且不共线重合',()=>{const l=JSON.parse(fs.readFileSync('content/overview-layout.json'));assert.equal(findOverlaps(l.edges).length,0);assert.equal(findNodeIntersections(l.edges,l.nodes).length,0);for(const e of l.edges)for(let i=1;i<e.points.length;i++)assert(e.points[i-1].x===e.points[i].x||e.points[i-1].y===e.points[i].y);});
test('论文简明总览的直接路径和反馈独立呈现，线不重合或穿节点',()=>{const l=JSON.parse(fs.readFileSync('content/paper-overview-layout.json'));assert.equal(findOverlaps(l.edges).length,0);assert.equal(findNodeIntersections(l.edges,l.nodes).length,0);assert(l.edges.some(e=>e.id==='allowed-direct'));});
