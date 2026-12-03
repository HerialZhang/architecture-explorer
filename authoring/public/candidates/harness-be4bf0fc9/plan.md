# Harness 重构完整方案与执行清单 v2.2

2026-12-02。本方案延续原 HR01–HR10，不另建 Harness、不改实验室或地勤分支。普通生产收尾与 RSI 独立改进资格分开验收。**已有软件整理完成，不代表整体运行验收完成。**

## 软件接续 v2.2：已完成的新增小步

最终产品 be4bf0fc9e514aeedaec07ae4686a6225f25f2b1。8b4239026 的候选历史来源修复继续保留；本次让UNKNOWN验证报告携带底层原始原因，原判定、采用条件与公开字段不变。源码44项、最终正常安装72项相关检查通过，四机发布480443字节与原记录相同；它们有重叠，不能相加为独立用例总数。

正常安装为 /home/lenovo/harness-refactor/install-be4bf0fc9-r2/app310。首版安装缺viewer生成资源，失败保留；核对原生成文件和输入未变后，复用原资源重新正常安装，原完整性检查通过。新未激活角色候选为 /mnt/robot-data/factory-releases/harness-hr10-software-20261202-r2/release/role-release.json。源码/构建/安装/角色副本一致，app312和原持久参数继承；本轮未再启动6角色，不把旧角色证据移给新版本。

完整工装RSI合同已形成9项证据责任及11处源码来源，见 [证据合同](../handoff/2026-12-02-harness-rsi-evidence-contract.md)。已确认缺的是完整公共安全证明生产合同以及完整R4独立runner/采用接线；原两目标合同不删除、UNKNOWN不改PASS。现存普通任务事实不等于独立证明。

网站新候选采用 candidate.harness-be4bf0fc9，与ece859b69旧页并存；保留旧页显示内容与历史证据，不覆盖main/论文。公开发布与机器人合并仍未执行。

## 前一小步 v2.1：软件继续，场景验收暂缓

用户最新要求“先不考虑场景验证，请持续修改 Harness”。因此 C04–C08 与 C11 暂缓，不以物理锁占用作为软件推进阻塞；即使地勤结束也不自动启动场景。下文原运行命令保留为历史接续资料。

该轮新增产品 8b4239026be9a981b0d25d22d467d0aab466edc1：修复验证作业靠最近100条列表查候选来源导致 batch_id 丢失。原持久作业库提供 candidate_batch，验证受理和结果共用；42项软件检查通过，四机发布记录逐字节不变。该轮未重新安装，安装/本机网页仍为 ece859b69；本轮已在上方 v2.2 同步新安装身份。详见 [本轮软件报告](../verification/2026-12-02-harness-software-continuation.md)。

下一步软件工作仍按确证问题最小修改：候选安装身份同步、公共接口交接审阅；完整工装 RSI 的证据生产合同与接线独立推进。无新增插件框架、兜底、门限或停机模块。软件完成与场景资格各自记录。

## 1. 最终要交付什么

同一套 SystemApp/RobotApp 公共框架承接不同场景。场景给出业务目标、Skill/编译内容、资源与完成条件；SystemApp 固定计划和版本、组织全场执行、汇总真实结果；RobotApp 兑现本机公开能力并报告事实；HAL/SAL 保留本体、传感器、标定、策略和执行器差异。

最终证明仍是用户普通入口发布任务、选择所有机器人、确认后完成原工装全工序。实验室/地勤后续接入这套接口，各自取得场景与本体资格；本轮不复制公共规划/运行模块到它们的分支。

## 2. 固定版本与资料位置

| 对象 | 固定身份 |
| --- | --- |
| 源码工作区 | /home/lenovo/harness-refactor/source |
| 分支 | codex/harness-refactor-20261130 |
| 最初统一main | 2e01958b0922a52d7110882264bd45934b5a07e8 |
| 当前软件产品 | be4bf0fc9e514aeedaec07ae4686a6225f25f2b1 |
| 上一版产品（保留） | ece859b696a64f71a55abb95aa7d2077136a9f06 |
| 当前接续读取报告HEAD | 0a235510beb3d668379befe2607ce58d25532b79 |
| 最近一次已核远端main（前一轮） | e7c97096061895417113e85135c2b36398e4e2c7 |
| 当前正常安装 | /home/lenovo/harness-refactor/install-be4bf0fc9-r2/app310 |
| 未激活角色发布 | /mnt/robot-data/factory-releases/harness-hr10-software-20261202-r2/release/role-release.json |
| 上一轮完整证据 | /home/lenovo/harness-refactor/evidence/HR09-preparation-20261202 |
| 本轮核对 | /home/lenovo/harness-refactor/evidence/HR10-install-and-contract-20261202 |

前一轮核对的main新增7个Real2Sim文件，与候选从2e01958b起的修改文件交集为空；现有Git三参数merge-tree未报告文本冲突；新参数--write-tree不受Git2.34支持的失败原件保留。这是文本核对，未实际合并，不证明运行语义兼容。候选源码、安装、活动发布必须分别记录。日后合入新main或改代码后，不得把本次安装与物理身份自动迁给新提交。

## 3. 整体调用与完成责任

```text
普通文字 / 真实语音
  → 原分类、澄清、选机 → SystemTaskNode / SystemPlanJobs
  → PlanningContext（当前事实 + 经核验Skill + 有来源历史知识）
  → 原模型规划 + 场景业务编译 → PlanningService 保存计划与版本
  → 用户确认 plan_id / revision / hash
  → TeamRuntime（依赖、资源、设备与机器人分派）
  → 原 ExecuteAssignment → RobotApp / LocalTaskRuntime
  → 原定位、导航、操作、运控 provider → HAL/SAL → 实际本体/仿真
  → 原步骤事件 / GetExecution / 设备结果
  → ExecutionResults 关联事实 → TeamVerifier 判断固定目标
  → MissionRepository / ContextStore → 全局态势与交互
```

SystemApp负责全任务组织和最终业务验收，RobotApp负责单机执行事实与本机控制责任。TeamVerifier判断目标是否满足；TeamRuntime依原规则更新生命周期；MissionRepository保存计划/任务事实。模型生成文本、Action返回、任务受理和业务成功是四件不同的事。

暂停/取消受理不等于立即物理停止；设备周期结束不等于物料已取走；任务图删除不清算holding、设备、空间或身体责任。原权限、输入验证、标定与失败证据继续保留。

## 4. 已实施的改前、改后和收益

HR01 已固定原统一 main、独立分支及多场景职责设计；HR02 已固定普通四机行为输入、完整编译图与计划/任务/结果身份，并把软件记录与历史物理证据分开。用户明确先完成重构后再做最后物理，因此 HR02 没有为了重复取证自动重跑物理。

HR03–HR07 的已证实产品修复、夹具修正和调用边界核对已完成；HR07 的完整 RSI 资格单独列入 C09–C11。HR08 已完成正常安装、候选角色接线与持久设置的软件范围；生产活动采用与最终完整运行仍进入 C04–C08。HR09 的启动身份与进度修复已完成，实际四机/麦克风仍待执行。HR10 本机候选与接入说明完成，公开发布与共享main合入未执行。

### HR03：场景构造回到原工装编译层

- 原来：PlanningService 的计划生命周期与工装选择、轮次绑定、预览构造混在一起。
- 现在：select_factory_batch_plan、bind_factory_production 和 build_workpiece_preview 在现有工装模块提供业务内容；PlanningService 保留 TaskRequest、保存、revision/hash、续接和执行提交。
- 收益：未来导览或地勤提供自己的业务构造，公共生命周期不用整份复制。没有增加插件框架。
- 证据范围：HR02 固定输入与普通四机发布逐字节对照；原完整工序、参数、资源与 provenance 不变。
- 产品提交：`73c86732a / 933d7f74f`。

### HR04：结果有归属，完成判定有唯一责任

- 原来：节点和步骤名复用时，旧 Assignment 的缓存或异步查询可能污染新轮次；全任务汇总分散在适配器与验证器。
- 现在：ExecutionResults 按当前实际派发 Assignment、能力请求和实例关联结果，移除被替换对象的缓存，保留未换机合法结果。TeamVerifier.verify_mission 统一汇总机器人及设备/感知目标。
- 收益：旧回调不能把新任务写成完成；传输与缓存不再重复负责业务验收。
- 证据范围：旧事件、旧查询、新轮次、未变 Assignment 的回归；holding、剩余责任、来源和 UNKNOWN 语义保留。
- 产品提交：`8a06668ad / 817b74722`。

### HR05：取消后不被先前控制回执覆盖

- 原来：暂停、恢复或查询已发出，取消后旧回执晚到仍可能写回 PAUSED、RUNNING 或 CONTROL_UNKNOWN。
- 现在：取消指定机器人时退役被取代的边界控制关联；旧回调失去当前身份。真正释放仍依据原控制和剩余责任。
- 收益：页面和任务状态反映当前控制请求，取消受理不会被说成机器人已停止或空手。
- 证据范围：原最小控制反例已转回归；旧共享模型/恢复夹具和语音断言已逐项结案，保留失败原件。
- 产品提交：`cfc4c6e65`。

### HR06：现场事实、历史知识和模型输入分清

- 原来：规划层重复判断历史知识适用性，跨模块直接引用内部实现；部分澄清字段与预算声明和消费者不一致。
- 现在：KnowledgeMemory 负责知识资格并提供原函数的公开入口；PlanningContext 负责组合本次输入。澄清问题保持结构传递；普通 TeamPlanner 输出上限 1024、规划超时上限 60 秒对齐原网关用途。
- 收益：不同请求复用同一知识判断，模型不会因为上游承诺了消费者拒绝的预算而在调用前失败。
- 证据范围：合法请求进入原边界，非法请求仍拒绝；无静默截断、放宽网关或新增重试。R4 反思用途的 2048 不能与普通 TeamPlanner 用途混同。
- 产品提交：`bee4f7316 / b0f45ee3a / f17644f81 / 5897d1a4c / fc9700cd1 / e591acf8a`。

### HR07：业务绑定身份贯穿规划，试验版本不冒充可采用版本

- 原来：已绑定机器人和内部包在 stage → jobs → context 中遗漏；trial 版本可能通过 rollback 变成 active。
- 现在：沿原调用链保留业务 robot_id 与 package_ref，经 SkillCatalog.get/read 核验后进入本次输入；rollback 明确拒绝 VALIDATION_TRIAL_ONLY，合法 baseline 与历史 ADOPT 回滚保留。
- 收益：业务包不会因普通发现目录隐藏而丢失，也不会把传入引用当作自证；试验和正式采用的证据边界一致。
- 证据范围：普通未选机仍澄清，错误 package/hash 仍拒绝；相关原失败已追踪，完整工装独立采用资格仍 UNKNOWN。
- 产品提交：`a14f109c3 / 4bb18051e / ce94b2fc8`。

### HR08：确认拒绝说清原因，配置有持久来源

- 原来：任务确认拒绝在交互层丢失具体 reason；测试设置可能被误当生产设置。
- 现在：保留原 MissionReceipt reason 与确认 plan/revision/hash，经原 task/rejected 返回。43 项原已校验默认值与 factory.operator、原 Team profile 持久保存，revision 2。
- 收益：操作者能看见真实拒绝原因；重启后读取可追溯配置，而不是依赖某次测试进程的临时值。
- 证据范围：普通 HTTP 四机计划 READY 后确认，真实拒绝 RSI_PLANNING_EQUIPMENT_EXECUTION_DISABLED 完整回传；这不是任务受理或执行成功。
- 产品提交：`4af1a0211；配置为候选发布资料`。

### HR09-startup：每次启动保存自己的不可变回执

- 原来：同一 data_dir 多次启动写固定 artifact_id，新的启动时间/UUID 与不可变存储冲突。
- 现在：process-memory-publication.<startup_id>；历史单份固定名可读，多次启动离线报告显式选择 startup-artifact-id。
- 收益：保留每次启动事实和原报告引用，待确认计划可在同目录重启读回，不覆盖历史证据。
- 证据范围：两个真实 System/HTTP 进程复用同目录，READY 计划与配置相同，两份回执均保留。未证明执行中的持物或设备责任恢复。
- 产品提交：`48f9a702d`。

### HR09-progress：任务进度由当前事实生成

- 原来：模型读到历史规划/动作话题后，把 READY 或未知状态写成正在加工、已经就绪。
- 现在：非执行状态的进度前缀由原状态函数生成；模型只负责知识解释。明确 EXECUTING 的原路径保持。
- 收益：模型生成的说明不再承担未执行进度的事实判断。未增加输出纠错器、兜底、重试或停机。
- 证据范围：保留 3 份真实模型错误样本；最终 UNKNOWN 与 READY 两个真实模型样本通过。不是所有话题效果或物理验收。
- 产品提交：`566872017 → df77f6bba → 9c6d2e058 → ece859b69`。

## 5. 公共接入合同（真实接口，不是新增API草案）

下表是本次重构的重点接口；函数准确签名、文件行号与SHA见source-audit.json。旧公开HTTP/ROS wire与原Skill未升级。

| 编号 | 接口 | 调用者/上游 | 下游 | 输入 | 输出 | 前提与范围 |
| --- | --- | --- | --- | --- | --- | --- |
| planning | PlanningService.bind_factory_batch | 计划作业/规划生命周期 | 现有工装编译函数 → 原计划保存/提交 | record、body、robots | 原业务绑定记录与原 TaskRequest/计划关联 | 本次轮次、物料、Skill、标定按原合同；确认仍固定 revision/hash。 |
| preview | build_workpiece_preview | PlanningService.prepare_workpiece | 现有工装工作流/编译模块 | context、robot_id、object_id；skill、base_goals、base_goals_hash | graph、summary、issues | 只构造业务预览；不取得机器人控制权，不独立保存计划。 |
| business | BusinessSessions._new_stage | 原业务 tick/start 路径 | SystemPlanJobs.create_stage | 已持久业务值、attempt、Planning Skill 版本 | 保存 stage 意图并提交原规划作业 | robot_id 来自业务绑定；package_ref 必须由目录核验，不改变普通用户选机。 |
| context | PlanningContext.context | SystemPlanJobs/PlanningService | ContextStore、SkillCatalog、KnowledgeMemory | objective_text，include_memory、include_active、bound_package | 本次规划上下文 | 现场事实和历史知识有不同来源；普通目录不因此暴露所有内部包。 |
| results | ExecutionResults._received / _store_result | 原 GetExecution 异步查询/步骤事件 | TeamRuntime.step_verified、EvidenceStore、TeamVerifier | 当前 key、future、实际 CapabilityResult | 保存已核身份结果，推进原目标验证 | 必须属于当前实际 Assignment、能力请求及生产实例；旧回调不能覆盖。 |
| verifier | TeamVerifier.verify_mission | ExecutionResults.report | 原谓词 evaluate 与 provider reports | goals、results、facts、provider_reports | VerificationReport：verdict、goals、snapshot_id、reason | required 失败为 UNSATISFIED，证据缺失为 UNKNOWN。任务状态终止不自动等于目标满足。 |
| control | scoped_control.control | TeamRuntime 原作用域控制入口 | 原单机控制发送/回执、责任保存 | runtime、command | 原控制受理与后续状态 | 暂停/取消受理、实际终止、holding/剩余责任分开；不新增自动关仿真。 |
| receipt | SystemTaskNode._execute_request | 文字/语音确认的原任务消息 | 原计划执行入口 → MissionReceipt → task/rejected | 确认消息及当前 plan/revision/hash | 原接受/拒绝消息，具体 reason | 无接受回执不宣布执行；传输未知仍按原合同。 |
| broadcast | BroadcastScheduler.summarize | 原周期播报工作流 | 原 LLMClient 和消息生成 | state、recent_events、mode、知识片段/llm | summary，再经原 voice_speak/chat_answer | 未知、READY 进度由程序生成；模型调用成功不证明内容正确或任务完成。 |
| startup | prepare_planning | 原 SystemApp 装配 | 原 EvidenceArtifacts 不可变存储 | node、config、args 等原装配参数 | 带 startup_id 的进程记忆发布回执 | 不自动恢复任务，不清算物料/设备/身体责任。 |
| adopt | PlanningSkillVersions.adopt / rollback | 原演化/版本 API | publication_proof、artifact 校验、原 active 事务 | 候选、validation_id、expected_active；或目标历史版本 | 采用/回滚事件与 active 版本 | ADOPT 要独立 PASS、improved、同 scope/版本/来源；trial 不得回滚采用。 |
| rsi-spec | PlanningSkillValidation.request / evaluate | 通用 BusinessLifecycle 的演化服务 | PlanningMujocoPairs → 原证据存储/资格评价 | request_id、candidate_id；固定 validation specification | 独立报告 artifact；随后 publication_proof 查询 | 现规格限定两目标和 OCCUPIED_RELEASE/ALL_CLEAR 配对；不等于 R4 完整工装。 |
| candidate-history | EvolutionJobs.candidate_batch | HarnessValidation.request/_run | 原evolution_jobs持久库 | candidate_id | 原batch_id，无来源仍为空 | 按kind及候选身份查询，不受最近列表限制，不新增表/缓存。 |
| paired-qualification | evaluate_pairs | HarnessValidation/PlanningSkillValidation | 原固定配对验收 | spec、results、subject/baseline SHA | verdict、improved、reasons及原指标 | UNKNOWN保留来源原因；原PASS/FAIL与资格条件不变。 |
| public-validation | HarnessValidationPort.get_validation | 原类型化验证消费者 | 原job/artifact/publication_proof | job_id | ValidationJob/ValidationReport | 原reason字段携带具体缺项，不升级wire，不授予采用资格。 |

## 6. 后续场景最小接入步骤

1. **先定义业务完成条件。** 工装是加工/检测/出料/返航；导览可定义到站、示意结束、讲解完成、访客明确继续等条件。后者是教学示例，尚不是代码已有字段。
2. **提供场景业务内容。** 通过现有Skill目录和场景自己的编译实现生成原任务模型，填写目标、依赖、资源、版本与step provenance。不复制PlanningService，不让LLM直接生成关节命令。
3. **注册参与者与能力。** 根据实际本体声明公开能力/profile和资源。G1/G2/M20名称相同不代表能力已装配；未装配provider保持真实缺项。
4. **绑定场景事实。** 地图、工位/展台、传感器外参、设备、对象身份来自各场景正式来源。当前事实不从历史知识或渲染世界真值冒充。
5. **复用普通计划和确认。** 请求经过原选机/澄清、plan/revision/hash确认，再经TeamRuntime与公开Assignment执行。
6. **补领域目标语义。** 能由既有谓词表达就复用；确需新目标类型时在原验证边界扩展生产者/消费者，保存缺证UNKNOWN，不能只加一个文字成功标记。
7. **逐层验收。** 编译/软件→正常安装→原公开请求→真实provider→完整场景物理；每一层标明范围。一个场景成功不授予另一个本体或REAL资格。

示例：一次“到硬件展台、收臂、讲解、等待继续”导览，站点/朝向/通道/讲解内容属于场景；到站与手臂能力属于RobotApp/provider；等待访客确认属于任务/交互流程；最终站点目标由SystemApp验收。此示例不创建新端点，不在本轮修改实验室分支。

## 7. 从现在到收尾：逐项动作与完成证明

| 编号 | 状态 | 要做什么 | 怎么做 | 如何证明 |
| --- | --- | --- | --- | --- |
| C01 | 已完成 | 冻结本次交接来源 | P8 原独立分支，产品 ece859b69，报告 715e25f22，起点 2e01958b；只读 fetch 最新 main e7c97096。 | source-audit.json 的 SHA、符号和 main 差异可复核；7 个上游 Real2Sim 文件与候选修改交集为空。 |
| C02 | 已完成（已有证据复核） | 逐项结清旧失败 | 复核 HR05 夹具/语音、HR06 七项、预算/超时、37 项冻结历史，不重复运行已通过的无关集合。 | 原450全纳入最终463；旧错误原件保留。37项历史有来源，原冻结索引仍漂移且不刷绿。 |
| C03 | 新软件候选已完成 | 同步源码、安装和持久配置身份 | 最终be4bf0fc9-r2正常安装与未激活角色候选，继承原app312/模型/Skill/标定及43项设置。 | 原安装完整性检查与安装内72项通过；源码与安装/角色三处修改一致。未启动新6角色或切active。 |
| C04 | 用户要求暂缓 | 取得独立运行窗口 | 只读重查 physical.lock owner；等待地勤自然结束，再核原发布指针/退出状态和实际账户。 | owner自然释放并保留旧case结果/计数；不关闭地勤、不抢锁、不套用旧case。 |
| C05 | 用户要求暂缓 | 沿原工具采用候选 | 锁与发布身份核定后，按原 facrictl 的 plan/start 及独立case流程接入候选；先记录原指针和恢复路径。 | 同一run/epoch下原全套生产角色实际READY，持久路径和加载摘要匹配；check_only不替代运行。 |
| C06 | 用户要求暂缓 | 真实麦克风与播放 | 届时提示用户说原唤醒词、“开始工装加工”、选择“所有机器人”，核计划后按原方式确认。 | 实际采集→唤醒→ASR→分类/澄清→完整计划→确认→公开执行；播放回执和现场可听分别记录。录音不能代替真麦克风。 |
| C07 | 用户要求暂缓 | 原四机完整 A→B→C→D→CH | 同一普通任务关联task/plan/revision/hash/mission/Assignment/execution/设备结果，保存全部工序及计数。 | 四机逐段到位、按放、设备周期、同件持有/释放/最终支撑、返航和业务目标均有真实证据；页面与终态一致。 |
| C08 | 用户要求暂缓 | 运行结束及问题归因 | 按原流程由运行方结束自己的case，核实际退出/结算/角色清理；失败区分重构、基线和环境。 | 失败原件和计数不删，不自动重跑旧case，不靠改算法/门限通过。会话退出与任务完成单列。 |
| C09 | 来源合同已固定，生产定义缺项明确 | 完整工装RSI证据责任 | 9项证据与11处真实符号分清已有、未接线和无生产合同。 | 固定目标与原证据已映射；完整公共安全证明无生产合同，保持UNKNOWN。 |
| C10 | 公共来源/诊断已修；完整工装接线仍未完成 | RSI最小软件接线 | 持久候选batch_id与UNKNOWN原始原因修复；完整R4 runner/proof仍依赖C09缺失生产定义。 | 44项源码/72项安装相关检查；不删除原两目标校验，不靠软件夹具造PASS。 |
| C11 | 用户要求暂缓 | RSI 独立配对及采用 | 使用独立基线/候选case、原锁和账户，核相同scope/初态与真实计数；通过原 publication_proof/adopt。 | 完整独立报告实际PASS且improved、证据可读、expected_active一致才可采用；普通任务通过不补资格。 |
| C12 | 新旧本机候选并存，未公开发布 | HR10网页与公共接口交接 | 新be4bf0fc9展示10组变化、15接口、27源码依据及完整证据合同；保留旧ece页面。 | 当前网站检查见本轮报告；候选、main、论文和运行资格分层记录。 |
| C13 | 文本合并审阅完成，运行结论待补 | 最新 main 合入审阅 | 固定当前分支与上游差异，逐项复核公开接口/装配/普通行为。最终运行证据随审阅材料交付。 | 文件不交叉只代表文本风险低；未完成C07不签最终兼容。当前不直接合共享main、不切发布。 |

### C04–C08 的历史运行入口（当前暂缓，不直接执行）

先只读确认实际状态，不能复制上次PID作为当前owner：

```bash
cd /home/lenovo/harness-refactor/source
git status --short --branch
git rev-parse HEAD
lslocks --json --notruncate -o PID,COMMAND,PATH
```

候选plan可沿已有工具查看（只规划启动，不表示服务READY）：

```bash
FACRI_FACTORY_ROLE_RELEASE=/mnt/robot-data/factory-releases/harness-hr09-final-20261202/release/role-release.json FACRI_FACTORY_STATE=/home/lenovo/harness-refactor/evidence/HR10-completion-20261202/candidate-state.json ./facrictl --setup factory plan --full-process
```

**当前不执行start/stop/指针切换。** 用户本轮暂缓场景验证；以上旧候选命令只保留为历史资料。恢复执行时重新核对当时的正确候选、实际账户、独立case及原工具参数，保存完整实跑命令。不得为写出一条固定命令猜测case、余额、锁owner或音频设备。

用户现场交互顺序固定为“开始工装加工”→“所有机器人”→核对完整计划→原确认；若原意图服务需要澄清，按真实提示处理。任务原话、识别文本和选机回执都留存，不从内部Planner直接派发代替。

## 8. RSI 独立验收合同与剩余工程

### 8.1 先区分现有三条路径

- 通用 `BusinessLifecycle.prerun` 已装配 `PlanningSkillValidation` 并将 `publication_proof` 绑定到版本库。不能写成所有RSI回调都未接。
- 现 `PlanningSkillValidation.request` 固定两个goal_ids、OCCUPIED_RELEASE/ALL_CLEAR条件；`PlanningMujocoPairs`复用原物理owner和来源核验。
- 完整工装 `prepare_factory_rsi` 另建 `PlanningSkillVersions`、`PlanningExperiments`、原BusinessSessions；当前未给该版本库绑定完整工装独立validation/publication_proof。`execute_round`明确标为 TASK_EXECUTION_ONLY_NOT_INDEPENDENT_VALIDATION。

### 8.2 不把三种目标集合互换

普通四机固定发布：52节点、36机器人Assignment、16设备周期、112步骤、116目标、40资源、52provenance记录。
R4工装固定目标：9阶段、13节点、29谓词（以实际编译合同为准）；源取件、工件身份、接受方/设备状态等证据保持原合同。
通用独立验证：目前是2目标与两种工位条件。不能把len(goal_ids)==2删除后宣称支持任意完整工序。

### 8.3 最小推进顺序与验证内容

1. 固定R4完整goal_contract与framework/Skill版本，复用factory_workflow/固定编译结果；复用fixed_goal_results检查所有必需阶段/节点/谓词，候选漏节点也必须产生缺项。
2. 逐项列出证据生产者：RobotApp能力结果、设备回执、同件holding/释放/最终支撑、公共任务目标、原生reset/计数/关闭证明；安全结论必须给出实际覆盖与来源，不能由“没有碰撞日志”推导零违规。
3. 明确完整公共安全报告的真实生产接口与允许覆盖。当前没有完整生产者/合同，qualify_sources仍给COMPLETE_PUBLIC_SAFETY_PROOF_UNAVAILABLE和UNKNOWN；本轮不凭空写一个PASS生成器。
4. 证据生产合同明确后，在现验证实现扩展固定完整工装规格与源读取；保留原两目标路径。先用漏目标、错版本/源、未清责任、缺安全、旧回执等反例验证，不增线上停机或额外物理门限。
5. 复用原adopt的subject_kind、subject/baseline SHA、scene/scope、独立PASS、improved、case/evidence及真实模型审计；expected_active与历史事件保留。
6. 独立配对case取得真正证据后再判资格；普通四机通过、6次真实模型请求或软件回归都不替代。

本步产出的是核实后的接口/证据设计；完整独立验收器实现与物理配对仍未完成。不给未知项虚构producer，不自动切换任何RSI active版本。

## 9. 不漏报的结论清单

| 项目 | 当前结论 | 影响 |
| --- | --- | --- |
| RUNTIME | DEFERRED_BY_USER | 用户本轮暂缓场景验证；活动发布采用和四机实际工序尚未验收，不阻塞软件工作。 |
| MIC | NOT_COVERED | 真实麦克风/现场播放等待运行窗口和用户发声；不以合成音频替代。 |
| RSI | UNKNOWN | 完整工装独立公共安全、配对目标/报告/采用装配与实际证明仍缺。 |
| ACTIVE_RECOVERY | NOT_COVERED | 本次重启只证明READY待确认计划；执行中持物、设备与身体责任恢复未证明。 |
| FROZEN | 历史已核，原检查FAIL保留 | 37项历史授权已结清；原冻结摘要仍有漂移，409 artifacts历史验证不替代运行资格。 |
| F04 | 保留原接口 | 公共摘要是否增加execution_id为演进讨论；原详细progress/received_evidence已保留关联，本轮无确证丢失，不强加字段。 |
| MERGE | NOT_DONE | 机器人分支未推送/合main；网站候选与机器人部署是独立发布。 |

历史463/463、旧安装31/31、旧6角色零积分保留各自身份。本轮源码44项、r2安装72项与安装完整性检查通过；四机发布记录仍为480443字节，SHA256 `cbe4a63550aaf3ae5b269efe2276956366d210c43f149edb68b21ab2aa06e7ba`。这些是分层且有重叠的证据，不累计成一个“全部通过”数字。本轮检查仅覆盖所列软件范围，未做场景运行验收。

## 10. 网站与交接

保留现有H02/main-f08、论文2611.18359v1和旧f49页面。当前候选使用独立ID `candidate.harness-be4bf0fc9`，旧ece859b69页保留，不重新给旧来源盖上候选commit。正文按总图→职责→改前改后→真实接口→执行清单→资格边界连续滚动；小细节用原生浮窗。来源地址用纯文本，原始证据/私有配置不进静态资源。

网站内容更新与机器人发布是两个事务。先本机核内容、链接、阅读行为和生产构建；网站发布沿已有Pages流程。机器人合入审阅只准备差异与证据，最终运行未完成不宣布“工装仍完整通过”。不自动将实验室或地勤代码合入当前分支。

## 11. 结束标准

普通Harness收尾需要C01–C08和C12–C13中的交接/审阅完成，并明确实际合入决定；RSI独立工作需要C09–C11实际完成。当前用户暂缓场景验证，相关项保持未验收，软件继续独立推进；不得把暂缓项改写为通过。已经完成的小步不重复重构，后续只修有确证反例的最小问题。
