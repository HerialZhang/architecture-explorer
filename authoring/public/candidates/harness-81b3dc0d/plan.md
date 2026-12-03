# Harness 重构完整方案与执行清单 v2.5

本轮代码：81b3dc0d353bddd4fb1607b95d355568c7eca890，完整工装固定合同与封存回执消费者已接入原验证类；80项离线检查、双模块边界及四机原发布对照通过。完整factory runner及生命周期装配仍未完成；详见 docs/handoff/2026-12-03-harness-factory-validation-contract.md。

2026-12-03 最新：用户要求停止系统，已通过原close完成。后续仅代码与离线检查，运行验收重新暂缓。详细结果见 docs/handoff/2026-12-03-harness-sim-contract-evidence.md。

2026-12-03。继续原独立分支；C13 按用户要求暂不执行。本轮不 fetch/合并 main，不修改实验室或地勤分支。

此前授权（已被最新停止指令取代）：恢复 C04–C08/C11 运行验收，仍等待地勤自然结束；到真实麦克风阶段提示用户现场发声。完整公共安全证据限定原 SIM 合同：控制权、输入合法性、已有碰撞检查、物料/设备剩余责任，复用原回执离线汇总。缺失仍 UNKNOWN，不新增在线门限、重试、兜底或停机模块。

上一轮完成：4404f45c8 修正多代候选验证的 active 祖先基线；3469b9775 增加原 SIM 证据覆盖报告；f1b7b1f29 仅修正原配对检查中不存在的函数替换，全部断言保留。最终源码相关83项、安装内111项通过（集合重叠，不累计）；普通四机发布仍为480443字节、原SHA不变。安装完整性检查通过，新角色候选未激活。

C09 已落地四域离线证据接口，但完整安全证明仍未获得。C10 完整R4 runner/采用装配未完成；核实其与旧两目标路径的部署owner也不同，不能仅放宽goal数量。详情见 docs/handoff/2026-12-03-harness-sim-contract-evidence.md。

## 1. 最终要交付什么

同一套 SystemApp/RobotApp 公共框架承接不同场景。场景给出业务目标、Skill/编译内容、资源与完成条件；SystemApp 固定计划和版本、组织全场执行、汇总真实结果；RobotApp 兑现本机公开能力并报告事实；HAL/SAL 保留本体、传感器、标定、策略和执行器差异。

最终证明仍是用户普通入口发布任务、选择所有机器人、确认后完成原工装全工序。实验室/地勤后续接入这套接口，各自取得场景与本体资格；本轮不复制公共规划/运行模块到它们的分支。

## 2. 固定版本与资料位置

| 对象 | 固定身份 |
| --- | --- |
| 源码工作区 | /home/lenovo/harness-refactor/source |
| 分支 | codex/harness-refactor-20261130 |
| 最初统一main | 2e01958b0922a52d7110882264bd45934b5a07e8 |
| 当前源码产品修改 | 81b3dc0d353bddd4fb1607b95d355568c7eca890 |
| 最近安装的构建源码（本轮未重装） | f1b7b1f29af978ecefaf70297f50ca6919a7c45f |
| 上一版产品（保留） | ece859b696a64f71a55abb95aa7d2077136a9f06 |
| 当前接续读取报告HEAD | 1a586b95bfa3547219399f5b49114f5a22e7e189 |
| 最近一次已核远端main（前一轮） | e7c97096061895417113e85135c2b36398e4e2c7 |
| 当前正常安装 | /home/lenovo/harness-refactor/install-f1b7b1f29/app310 |
| 未激活角色发布 | /mnt/robot-data/factory-releases/harness-hr10-sim-contract-20261203/release/role-release.json |
| 上一轮完整证据 | /home/lenovo/harness-refactor/evidence/HR09-preparation-20261202 |
| 本轮核对 | /home/lenovo/harness-refactor/evidence/HR10-rsi-and-runtime-20261203 |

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
| rsi-spec | PlanningSkillValidation.request / evaluate | 通用 BusinessLifecycle 的演化服务 | PlanningMujocoPairs → 原证据存储/资格评价 | request_id、candidate_id；固定 validation specification | 独立报告 artifact；随后 publication_proof 查询 | 旧两目标路径保留；新增完整R4固定合同/封存回执读验。原条件配对与资格检查保留，factory运行器未装配。 |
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

## 7. 当前逐项执行与完成标准

| 编号 | 状态 | 本步动作 | 完成证明 |
| --- | --- | --- | --- |
| C01 | 已完成的历史基线保留 | 固定当前分支、源码、安装与发布身份。 | f1b7b1f29、安装描述和角色包各自SHA；最新远端main本轮未核。 |
| C02 | 旧项结案保留；本轮新增夹具已结案 | 旧463项及37项历史结论保留；配对启动夹具只移除不存在的require_ui_available替换。 | 原失败与单独提交f1b7b1f29保留；原启动/私有上下文断言未改。 |
| C03 | 本轮软件候选完成 | 正常安装并装配新未激活角色包，继承app312/模型/标定/Skill及43项持久设置。 | 完整性检查、安装内111项、源/安装/角色内容一致；不等于角色已启动。 |
| C04 | 地勤已自然结束并核实 | 只读核锁owner及完整退出，不停止地勤或抢锁。 | 原owner自然释放、退出/旧case计数保留，再登记独立case。 |
| C05 | 原候选已READY；按用户新指令关闭 | 按原factory owner采用新角色候选，保存原指针、配置和恢复路径。 | 真实角色READY与配置身份一致；只读plan不替代。 |
| C06 | 现场音频/回应部分证据；完整链未验收，暂缓 | 提示用户现场说唤醒词、普通任务、所有机器人，核计划后确认。 | 真采集/ASR/澄清/完整计划/确认/播放回执；不以录音替代。 |
| C07 | 未执行完整工序，按新指令暂缓 | 普通四机完整A→B→C→D→CH。 | 全任务/计划/Assignment/能力/设备/目标证据，完整工序和物料责任闭合。 |
| C08 | 本case原close/清理/52261步留档完成 | 原owner关闭自己的case并结算。 | 原失败计数与清理证据保留；不自动重跑旧case。 |
| C09 | 四域离线证据接口完成；完整证明缺项仍在 | collect采原日志/关闭回执；qualify_sources携带sim_contract_evidence。 | 缺失、观察模式、错run/epoch、截断/滚动、持物均不被写成安全通过。 |
| C10 | 活动基线、完整目标和回执读验软件完成；factory运行装配未完成 | 下节按factory owner、完整目标、公共请求与证据消费者逐处接线。 | 原两目标合同保留；9阶段/13节点/全部固定谓词、版本与资格来源真实贯通。 |
| C11 | 按新指令暂缓运行；独立资格UNKNOWN | 独立baseline/candidate配对，原锁/预算/新case。 | 实际独立PASS、improved、来源完整、expected_active一致后才可采用。 |
| C12 | 新本机候选验证完成，未公开发布 | 独立candidate.harness-3469b9775，保留旧main/论文/候选。 | 内容与源固定SHA一致，原始证据/私有配置不进网站。 |
| C13 | 用户明确暂不执行 | 不做新main合入工作。 | 不fetch/合并/推送机器人分支。 |

## 8. C09：已实现的证据接口和边界

原来只有 COMPLETE_PUBLIC_SAFETY_PROOF_UNAVAILABLE；现在仍保留原原因，同时返回 facri.sim-contract-evidence.v1 的四域报告：
控制权、输入合法性、碰撞检查、剩余责任。每域有coverage、observations、missing、source_files和public_refs。
这是离线来源与覆盖说明，不增加在线校验或授予安全资格。

collect读取原native-contact-checks、readback、日志关闭metrics、physics.json、原native-stop与公共mission结果。
日志完整仅表示所写日志完整；不表示全任务、所有输入或全控制权责任已覆盖。
OBSERVED的接触计数是跨样本记录数，不是独立事故数或违规数；DIAGNOSTIC_ONLY不变为碰撞通过。
报告总verdict仍UNKNOWN，safety_violations保持null。原adopt/rollback/expected_active和物理规则不变。

## 9. C10：完整工装仍需完成的实际接线

以下区分本轮已落地的软件合同与仍未装配的运行部分。

1. 内部规格合同已完成；正式完整工装独立profile来源与生产装配仍待完成。以原PlanningExperiments.create冻结的原编译目标为依据，保留9阶段/13节点/全部谓词、物件、机器人、接收端profile、物理scope和Skill包/哈希。普通四机52节点/116目标与R4目标不可互换。
2. 复用现行factory owner与原角色发布。旧paired_context.bind加载deployment/system.py；现行完整工装在deployment/factory_system.py。应沿原factory的配置、状态、锁、预算和退出流程接入独立case，不能把旧二目标launcher视为已具备完整工装装配。
3. 独立试验Skill只在该case的原PlanningExperiments/BusinessSessions中使用，不把trial写成active；首次规划保持原确认/公开请求边界，禁止从内部直接派发替代公共入口。
4. 本轮已完成factory_goal_evidence与fixed_stage_results，接入PlanningSkillValidation.evaluate，复用fixed_goal_results及原不可变artifact读验。核所有固定节点/谓词、来源、run/epoch、责任、接收端和完整分母，保留失败和缺证UNKNOWN。业务get返回SUCCEEDED不是独立proof。
5. 在prepare_factory_rsi明确装配原PlanningSkillValidation、作业、版本库和publication_proof消费者；现business_routes仍以rsi_scene_one为入口，不能只把factory_sessions赋给它，暴露不支持的preview/create语义。
6. 同输入离线反例先覆盖：短计划、错scope/版本、旧回执、未释放责任、缺安全、V2对当前active祖先。只有完整原生配对证据取得后再判独立采用资格。

此前已修正第6项中的多代active基线：验证V2时基线取当前active祖先V0，不再误取未采用V1；原expected_active和祖先关系检查保留。

## 10. 运行及停止
地勤自然结束后，候选通过原零积分六角色检查。实际新case FACTORY-20261203T012705-ab68达到READY。
用户随后要求停止系统；原close已完成，owner/supervisor退出，角色清理无错误，物理锁释放。
actual_physics_steps=52261、warmup=0、training=0；这是启动运行记录，完整工序未验收，RSI独立资格不变。
任务专属发布选择已恢复为本轮前不存在状态，共享发布指针未改。候选release-r2与全部失败/关闭证据保留。
后续只做代码和离线检查，不自动恢复系统、模型、语音、物理或RSI运行。

## 11. 保留项与结束标准

- RSI：完整独立资格UNKNOWN，C09覆盖报告不补缺失的控制权历史/全部输入验证/独立设备身体责任。
- 普通运行：C04已核、C05曾READY后关闭、C08本case清理完成；C06/C07未完成，按用户新指令暂停运行。
- 活动恢复：已取得READY待确认状态重启证据；执行中持物/设备责任恢复仍未验收。
- 冻结：37项历史核对与409 artifacts结论保留，原冻结检查仍报告源码漂移，未刷新旧索引。
- F04：保留现公开摘要，execution_id演进讨论与已有详细关联分开。
- 网站：本机候选与公开站点分开；网站更新不改变机器人运行资格。
- C13：明确暂不实现。

普通Harness完成需要真实普通四机与交互验收及交接；RSI独立能力需要C09–C11完整证据。用户排除的C13不在本轮执行。不能把本轮80项、此前83项/111项或原历史463项相加冒充全部验收。
