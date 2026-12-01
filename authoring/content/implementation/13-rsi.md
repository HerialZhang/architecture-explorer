# RSI：固定目标下如何改进规划Skill

本章先解释职责，再沿接口看输入、返回与状态。所有过程均为固定源码讲解，不触发运行。

<!-- claim:claim.impl.r03.13-rsi-1 -->
## 什么在改，什么保持不变

**源码观察 · 固定 main f08a69fee829**

RSI在这里是规划Skill改进。输入是固定goal_contract、原Skill和本次尝试证据；输出是带hash的说明与transition_rules候选。目标与本体控制代码不随候选变化。实验服务只在显式配置时装配，planning_only不派发执行。

依据截图：[rsi_lifecycle.py · prepare_factory_rsi](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/system_app/system_app/rsi_lifecycle.py#L7-L63)。

<!-- claim:claim.impl.r03.13-rsi-2 -->
## 从失败证据到候选

**源码观察 · 固定 main f08a69fee829**

PlanningExperiments._reflect_skill实际调用evolution_manager中的reflect_experiment。它复用reflection_engine公开协议/JsonModelClient，分别提出diagnosis和candidate，必要时做一致性审阅。模型不决定关节命令，不删掉固定验收目标。

依据截图：[planning_evolution.py · reflect_experiment](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/system_app/system_app/modules/evolution_manager/lifecycle/planning_evolution.py#L212-L422)。

<!-- claim:claim.impl.r03.13-rsi-3 -->
## 候选怎样进入机器人执行

**源码观察 · 固定 main f08a69fee829**

BusinessSessions维护业务attempt与stage。固定解释器消费transition_rules和设备接收反馈，产生DISPATCH、UNKNOWN、STOP_ATTEMPT或DEFER_AND_REOBSERVE。阶段仍经原PlanningService、TeamRuntime、RobotApp执行。9业务节点、13编译节点和29谓词分别表示业务、可执行图和目标验证；它们不是同一份计数。

依据截图：[business.py · BusinessSessions](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/system_app/system_app/modules/team_planner/lifecycle/business.py#L19-L648)。

<!-- claim:claim.impl.r03.13-rsi-4 -->
## 试验、重验、采用各是什么

**源码观察 · 固定 main f08a69fee829**

register保存候选与来源，不等于adopt。当前装配没有publication_proof，不能据仓里有adopt方法说候选已全局采用。revalidate是新case中同版本重验，reconcile核对已有执行身份，不重发旧动作。执行中取消实验会话不代替原mission停止。

依据截图：[planning_skills.py · register](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/system_app/system_app/modules/evolution_manager/infrastructure/storage/planning_skills.py#L44-L81)。

<!-- claim:claim.impl.r03.13-rsi-5 -->
## 历史V0/V1该怎么读

**源码观察 · 固定 main f08a69fee829**

R01核对的2026-11-24归档：V0为FAIL，2/9目标；V1为PASS，9/9目标。档案资格为TASK_EXECUTION_ONLY_NOT_INDEPENDENT_VALIDATION，归档重验不等于一次新reflection/training。本网站不把录像、模型归因或单次任务通过当成独立泛化验收。R4证据也不迁移给实验室G1/G2/M20。

依据截图：[rsi_exhibit.py · (file)](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/apps/collaboration_platform/src/embodied_hybrid/modules/presentation/rsi_exhibit.py#L1-L35)。

## 接口阅读顺序

- [GET /api/rsi/plan-config](interfaces.md#impl-rsi-http-config) · `impl.rsi.http.config`
- [GET /api/rsi/plan-sessions](interfaces.md#impl-rsi-http-sessions) · `impl.rsi.http.sessions`
- [POST /api/rsi/plan-sessions](interfaces.md#impl-rsi-http-create) · `impl.rsi.http.create`
- [GET /api/rsi/plan-sessions/{session_id}](interfaces.md#impl-rsi-http-session) · `impl.rsi.http.session`
- [GET /api/rsi/plan-sessions/{session_id}/rounds/{round_index}/evidence](interfaces.md#impl-rsi-http-round-evidence) · `impl.rsi.http.round-evidence`
- [POST /api/rsi/plan-sessions/{session_id}/advance](interfaces.md#impl-rsi-http-advance) · `impl.rsi.http.advance`
- [POST /api/rsi/plan-sessions/{session_id}/execute](interfaces.md#impl-rsi-http-execute) · `impl.rsi.http.execute`
- [POST /api/rsi/plan-sessions/{session_id}/revalidate](interfaces.md#impl-rsi-http-revalidate) · `impl.rsi.http.revalidate`
- [POST /api/rsi/plan-sessions/{session_id}/reconcile](interfaces.md#impl-rsi-http-reconcile) · `impl.rsi.http.reconcile`
- [POST /api/rsi/plan-sessions/{session_id}/cancel](interfaces.md#impl-rsi-http-cancel) · `impl.rsi.http.cancel`
- [GET /api/rsi/exhibit](interfaces.md#impl-rsi-http-exhibit) · `impl.rsi.http.exhibit`
- [GET /api/rsi/exhibit/media/{name}](interfaces.md#impl-rsi-http-media) · `impl.rsi.http.media`
- [GET /api/rsi/exhibit/evidence/{name}](interfaces.md#impl-rsi-http-evidence) · `impl.rsi.http.evidence`
- [RSI可选装配](interfaces.md#impl-rsi-assembly) · `impl.rsi.assembly`
- [候选版本登记与采用边界](interfaces.md#impl-rsi-skill-register) · `impl.rsi.skill-register`
- [证据归因和Skill候选](interfaces.md#impl-rsi-reflection) · `impl.rsi.reflection`
- [实验轮次转原任务执行](interfaces.md#impl-rsi-round-execution) · `impl.rsi.round-execution`
- [业务阶段与原任务桥](interfaces.md#impl-rsi-business-stage) · `impl.rsi.business-stage`
- [候选transition_rules解释](interfaces.md#impl-rsi-transition-policy) · `impl.rsi.transition-policy`
- [RSI归档绑定和发布清单](interfaces.md#impl-rsi-archive-binding) · `impl.rsi.archive-binding`

本章只说明源码及配置调用路径。实际装配、模型效果、当前物理执行及独立泛化未在本轮验证。
