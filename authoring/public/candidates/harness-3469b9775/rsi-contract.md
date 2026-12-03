# 原 SIM 合同离线证据接口（2026-12-03）

状态：软件接口与必要回归已实现，完整独立安全证明仍UNKNOWN。

## 授权与目标

用户确认“按现有 SIM 合同范围实现”：控制权、输入合法性、原碰撞检查、物料/设备剩余责任。
本次仅离线汇总原回执，不改变控制权、输入验证、碰撞策略、标定或运行失败语义。

## 真实调用链

原PublicMujocoPairs → deployment/paired_run.execute → 原owner退出 → collect →
原来源artifact → qualify_sources → sim_contract_evidence →
原配对结果/PlanningMujocoPairs → 原验证报告与publication_proof。

输出为原结果行新增sim_contract_evidence；没有新HTTP端点或在线总控。
schema_version为facri.sim-contract-evidence.v1，scope为EXISTING_SIM_CONTRACTS。
每域都有coverage、observations、missing、source_files、public_refs，来源文件记录原路径和完整SHA256。

| 域 | 已能读取的事实 | 尚不能证明 |
| --- | --- | --- |
| 控制权 | 原physics命令模式、native_stop清驱动/停止回执 | 整个任务的申请、委派、交接、释放历史 |
| 输入合法性 | 当前异步应用命令的run/epoch、模式、接收类型与日志完整性 | 全部公开请求的输入验证与拒绝覆盖 |
| 碰撞检查 | 原readback策略、CLEAR/OBSERVED/REJECTED计数、观察接触样本、关闭metrics | 观察记录不等于执行判定，完整日志不等于全部公共覆盖 |
| 剩余责任 | 原mission origin/holding/remaining_responsibility及原terminal_proof | 独立设备与身体责任的完整范围 |

OBSERVED的observed_contact_samples为各日志样本计数之和；同一接触可能反复出现，不能称为独立碰撞事件或安全违规。
日志损坏、截断、错run/epoch、滚动缺失与原失败均保留。
完整性只使用原writer的complete/closed/accepted/written/rejected/rollovers及实际解析计数，不增加运行门限。

报告总verdict为UNKNOWN，safety_violations为null；COMPLETE_PUBLIC_SAFETY_PROOF_UNAVAILABLE保留。
外部传入verified=true或safety_violations=0不成为资格证据。

## 修改与验证

- 4404f45c8：PlanningSkillValidation.request取当前active祖先作为验证baseline；V2不会误用未采用V1。
- 3469b9775：原collect增加日志/关闭来源，qualify_sources增加四域覆盖。
- f1b7b1f29：独立移除旧测试对已不存在require_ui_available的monkeypatch；原断言保留。

5项新增覆盖回归：无源/伪造成功、异步及观察模式、错身份与滚动/损坏、停止但仍持物、截断及错误分隔。
新增active祖先3项回归；原失败样本保留。
最终相关源码83项通过；安装内111项通过；两集合有重叠。
四机完整发布480443字节，SHA256 cbe4a63550aaf3ae5b269efe2276956366d210c43f149edb68b21ab2aa06e7ba，和原基线相同。
这些均为软件与安装证据，本轮物理0步、真实模型0请求，无新角色启动。

## 完整R4资格为什么仍未完成

旧两目标验证与现行工装的目标合同、公共入口、部署owner不同。
PlanningSkillValidation仍保留原2目标/OCCUPIED_RELEASE/ALL_CLEAR合同；
旧paired_context使用deployment/system.py；现行工装使用factory_system.py。
prepare_factory_rsi仍未装配完整工装独立runner/publication_proof。
后续须按完整固定目标与原角色生命周期逐处接线，不删除原二目标校验、不把本报告作安全PASS。

## 证据位置

P8：/home/lenovo/harness-refactor/evidence/HR10-rsi-and-runtime-20261203
source-audit-final.json保存32处真实符号、签名、行号和文件SHA。
sim-contract-red*.log、sim-contract-green.log、sim-contract-regression.log保留首次收集错误、缺接口反例及旧夹具失败。
paired-fixture-green.xml、final-installed.xml为最终检查。
candidate-final-source-identity.json及deployment/stage-result.json固定源码/安装/候选身份。
