<!-- claim:claim.impl.h02-evolution -->
## A：已有Harness调度程序链

EvolutionManager读取批次与任务证据，分析流程实际使用ReflectionEngine。候选改变受限Harness program。HarnessValidation根据配置冻结case、身份和预算，通过指定独立runner做候选/基线配对比较；HarnessVersions只在对应验证证明、作用域、哈希、改进条件等满足时采用。

HarnessLifecycle源码明确执行`versions.publication_proof = validation.publication_proof`。这证明装配代码存在，不证明本轮runner已运行或任何候选已通过。

## B：R4规划Skill链

PlanningExperiments的`_reflect_skill`调用`reflect_experiment`，复用反思协议与JsonModelClient；不能画成它实例化了同一套ReflectionEngine流程。候选改变instructions_md及受约束transition_rules，固定目标合同保留。BusinessSessions和固定解释器经原规划/任务链执行。

固定f08的`prepare_factory_rsi`构造PlanningSkillVersions时没有传publication_proof。候选登记、轮次试验与全局采用是不同动作，不能借A链的绑定给B链背书。

| 对照 | A：调度程序链 | B：R4规划Skill链 |
| --- | --- | --- |
| 可变对象 | 有限Harness program | instructions_md、transition_rules |
| 诊断 | ReflectionEngine | reflect_experiment |
| 状态承载 | HarnessStore、EvolutionJobs、HarnessVersions | BusinessState、试验轮次、PlanningSkillVersions |
| 执行 | 原TeamRuntime | 原业务、规划和TeamRuntime |
| 采用证明 | 生命周期已绑定证明接口；仍须有效验证 | 当前装配未传publication_proof |
| 本轮结论 | 源码已阅读，运行未验证 | 源码已阅读，运行未验证 |

两条链都不意味着在线训练模型权重。以后是否共享证据结构、是否统一某个接口，应先确认两种候选和资格边界的真实需要。
