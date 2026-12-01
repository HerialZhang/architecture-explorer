import test from 'node:test';
import assert from 'node:assert/strict';
import {archiveAddress,SNAPSHOT,PREVIOUS_SNAPSHOT} from '../.local/test-build/route.js';
test('旧根分享定位到独立旧包，完整保留对象、映射、来源和步骤参数',()=>{
 const hash='#/read/walkthrough?v='+PREVIOUS_SNAPSHOT+'&object=impl.robot.execute-assignment&detail=sources&anchor=walkthrough&compare=mapping.tool-interface.dispatch-chain&member=impl.robot.capability-router&flow=flow.impl.navigation-handoff&step=step.impl.navigation-handoff.04&stop=tour.hardware-left&search=Lightning';
 const url='http://127.0.0.1:18746/review-r03/'+hash;
 assert.equal(archiveAddress(url),'http://127.0.0.1:18746/review-r03/versions/'+PREVIOUS_SNAPSHOT+'/'+hash);
});
test('新版和未知版本不替换，旧目录不循环重定向',()=>{
 for(const href of ['http://localhost/app/#/read/paper-overview?v='+SNAPSHOT,'http://localhost/app/#/read/paper-overview?v=unknown','http://localhost/app/versions/'+PREVIOUS_SNAPSHOT+'/#/read/paper-overview?v='+PREVIOUS_SNAPSHOT])assert.equal(archiveAddress(href),null);
});
