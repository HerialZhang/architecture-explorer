# Harness / RSI 证据合同与接线清单

固定源码 be4bf0fc9e514aeedaec07ae4686a6225f25f2b1，2026-12-02。本文件是研发合同，不是线上配置或独立通过证明。对应机器可读清单：harness-rsi-evidence-contract-20261202.json。来源含11处实际符号、行号及文件SHA。

## 1. 先分清三件事

- 普通任务：SystemApp计划、确认、调度，RobotApp执行，TeamVerifier按业务目标判断完成。
- 改进实验：PlanningExperiments观察固定目标下的结果并提出Planning Skill候选；原任务执行标记TASK_EXECUTION_ONLY_NOT_INDEPENDENT_VALIDATION。
- 独立采用：另外固定baseline/candidate、相同初态与框架版本，取得实际结果及独立资格后，才由原PlanningSkillVersions.adopt采用。一次普通任务成功不是这一证明。

用户现阶段暂缓场景验证。这里继续软件合同、来源查询和诊断接线，不启动模型或物理，不产生新的采用资格。

## 2. 已有与缺失的接口

| 编号 | 要回答的问题 | 生产者 → 消费者 | 当前结论 |
| --- | --- | --- | --- |
| RSI-E01 | 候选及采用基线身份 | PlanningSkillVersions.register/get; EvidenceArtifacts → PlanningSkillValidation.request; PlanningSkillVersions.adopt | EXISTS；R4版本库未装配完整独立 publication_proof |
| RSI-E02 | 固定完整业务目标 | team_planner.domain.factory_workflow.scenario; 原工装编译器 → fixed_goal_results; BusinessSessions | EXISTS；R4九阶段/13节点/29谓词不能替换为通用两目标或普通四机116目标 |
| RSI-E03 | 执行结果与剩余责任 | 原RobotApp能力结果、设备结果、TeamVerifier、BusinessSessions → fixed_goal_results; FactoryExecution.refresh_execution/_refresh_business | EXISTS_TASK_ONLY；工序目标满足不自动成为独立改进证明 |
| RSI-E04 | 独立配对初态与实际计数 | 原MuJoCo reset/readback、原预算结算、会话关闭报告 → PublicMujocoPairs; qualify_sources; evaluate_pairs | EXISTS_FOR_ORIGINAL_RUNNER；本轮无物理证据；完整R4独立配对入口未装配 |
| RSI-E05 | 完整公共安全证明 | 当前无生产合同 → qualify_sources; evaluate_pairs | PRODUCER_CONTRACT_MISSING；当前原生接触日志不能证明完整安全；源码仅消费该字段并明确填None，不能推断0或新造PASS |
| RSI-E06 | 完整工装独立runner接线 | 待复用原物理owner与R4业务链，尚未实现 → prepare_factory_rsi; PlanningSkillValidation | NOT_BOUND_FOR_FULL_FACTORY；原PlanningMujocoPairs只接受原两目标合同；缺完整目标/证据映射，不删除旧校验凑接通 |
| RSI-E07 | 不可变验证报告及公开诊断 | HarnessValidation._run; PlanningSkillValidation.request/evaluate → publication_proof; HarnessValidationPort.get_validation | SOFTWARE_UPDATED；UNKNOWN现在保留来源原因；报告完整不表示资格通过 |
| RSI-E08 | 采用与回滚 | 已有独立publication_proof，完整工装缺失 → PlanningSkillVersions.adopt/rollback | CONTRACT_PRESERVED；独立PASS且improved及来源/身份真实才可采用；trial不得rollback成active |
| RSI-E09 | 候选历史任务批次 | 候选工作流写入原EvolutionJobs → EvolutionJobs.candidate_batch; HarnessValidation.request/_run | SOFTWARE_FIXED；无来源保持原空值；已保存来源不再受最近100条展示限制 |

## 3. 固定目标与软件事实怎么沿现有链流动

factory_workflow.scenario / 原Skill与编译结果
→ SystemPlanJobs 与 PlanningService固定计划、revision/hash
→ BusinessSessions / 原普通执行入口
→ TeamRuntime / ExecuteAssignment / RobotApp
→ 能力与设备结果 / TeamVerifier
→ fixed_goal_results 检查全量目标
→ FactoryExecution 保存执行事实
→ 独立runner取得另一组baseline/candidate实际来源
→ qualify_sources / evaluate_pairs / PlanningSkillValidation
→ 不可变报告
→ publication_proof
→ PlanningSkillVersions.adopt

前半段公共任务链已经存在。后半段的通用程序及原两目标验证已有实现；完整R4组合的独立runner、公共安全证明和采用回调未接通。不能画成一条已运行成功的完整线。

任务目标集合分别是：原普通四机52节点/116目标；R4完整工装9阶段/13节点/29谓词；原通用Planning Skill独立验证2目标与两种工位条件。它们不能互相替代。

## 4. 本轮实际软件改动

### 历史来源不依赖近期列表

8b4239026：EvolutionJobs.candidate_batch 从原SQLite表按候选身份查询；HarnessValidation受理和结果共用。公开list的50默认/100上限保留，不扩容列表、不加缓存。100条新作业之后以及重启后仍保留原batch_id。

### UNKNOWN保留具体原始原因

be4bf0fc9：evaluate_pairs只在原本已判UNKNOWN的两个返回处并入来源reasons。原“不完整配对”与“安全/责任缺证”代码继续保留；原PASS/FAIL、成功数量、improvement、门限、对照分母均未改变。

真实消费者为HarnessValidation与PlanningSkillValidation。类型化接口HarnessValidationPort.get_validation继续返回原ValidationReport.reason，无新字段。COMPLETE_PUBLIC_SAFETY_PROOF_UNAVAILABLE现在能从底层到公开接口保留。

这是诊断完整性，不是新增安全门禁；没有把文字原因变成新的资格条件。回归明确验证：仅有诊断文字不会改变原本的PASS/FAIL；缺少真实字段仍按原规则UNKNOWN，采用继续拒绝。

## 5. 完整工装RSI后续软件实施顺序

1. 保持现有固定目标生产者与fixed_goal_results，不复制第二份完整工序、验收器或总控。
2. 完整公共安全证明先形成真实生产合同：谁产生、实际覆盖哪些事实、与哪个run/epoch/本体/Skill关联、如何不可变保存。当前源码搜索无该生产接口；只有消费方和显式缺项标记。
3. 在已有独立runner/PlanningSkillValidation处适配完整工装目标与结果形态。保留原两目标合同和拒绝语义。不能单独删len(goal_ids)==2、把None改0或把普通任务报告改名为独立验证。
4. 给原R4版本库绑定这一完整工装publication_proof；保留scope、hash、expected_active、真实模型来源和历史ADOPT。
5. 软件检查分别覆盖遗漏固定目标、错候选/基线/初态/框架、未清物料责任、缺公共证明、旧回执与合法原两目标；原失败证据保留。
6. 实际独立配对属于用户已暂缓的场景验证。软件接通只能说明请求和事实到达，不能自动补独立资格。

第2项目前缺业务与证据生产定义。不能通过新增兜底、自动停机或新门限推导出该定义，也不应为让检查全绿生成假的完整安全报告。第3–4项依赖第2项；本轮不写无人消费或只在测试中成立的接线。

## 6. 安装、来源和资格

新产品需要自己的正常安装与未激活候选身份。已安装或已发布的旧来源不能重标为新提交；qualification.py也在原Planning runner的framework来源列表中，所以旧独立来源摘要不能自动转移给新版本。原冻结索引、失败记录及旧网页都保留。

当前已取得源码44项相关回归；正常安装和新候选检查结果见本轮状态报告。没有模型/物理通过，不发布RSI版本。
