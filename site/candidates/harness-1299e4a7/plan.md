# Harness 后续修复与验收执行方案

更新于2026-12-14：A1参考帧调用修复完成，当前产品1299e4a7；源码/安装各374项、六角色零积分和持久配置实际读回已核。独立case29da通过普通四机选机/确认并实际执行，但B→C发生三台导航输入失败；一号另核暂停、恢复和取消保留责任。最终24成功、3失败、25取消，COMPLETED_UNVERIFIED。会话正常关闭，实际309515步；A2根因、完整工序及下一轮执行未完成。跨场景合同矩阵已形成，RSI独立资格仍UNKNOWN。

> 执行者：采用 superpowers:executing-plans 逐项实施；未经用户批准不启用 subagent。本文是计划，不是修复完成报告。

**目标：** 在 P8 原 Harness 独立分支收敛剩余问题，取得当前候选的运行证据；跨场景复用和 RSI 采用资格分别验证。

**架构：** 保留 SystemTaskNode → SystemPlanJobs → PlanningService → TeamRuntime → RobotApp 原链。复用现有定位、导航、结果、责任、安装和验证模块；只修改有反例支持的根因，不重建总控或插件框架。

**技术栈：** 当前 HR 分支的 Python、ROS 2、既有原生依赖与 Docker 安装环境；本轮不迁移到共享 main 的新架构。

**依据：** 用户本轮“先生成 PDF，再制作方案”；P8 的 HR13–HR16 报告、现行研发规则、HR16 固定检查及本次只读源码核对。后续两条工作线按第 13 页“当前候选运行”“复用与改进资格”组织。

## 1. 原方案编写时的固定核对结果（历史记录）

- 服务器：P8，SSH 别名 p8，对应 lenovo@192.168.123.100；已实际连接。
- 工作树：/home/lenovo/harness-refactor/source。
- 分支：codex/harness-refactor-20261130。
- HEAD：2820bcef6a0b4b628701877ef8c7b5fd6b939583；工作区干净。
- HR16：34 个去重检查文件，342 项唯一用例通过；本次读取原结果，没有重新运行并伪装成新结果。
- 四机普通发布记录：480443 字节，SHA256 cbe4a63550aaf3ae5b269efe2276956366d210c43f149edb68b21ab2aa06e7ba。
- 已保存的上一轮 Harness 安装来源是 11a4bca4e0cc400b944bbf99957bd545de094d15。HR13 的完整四机首轮成功属于该版，不授予 2820bcef 运行资格。本次不将旧 release 文件称为当前活动发布。
- 原工作树内没有 .local/progress-ledger.md；实际共享账本在 /home/lenovo/桌面/FACRI-Platform/.local/progress-ledger.md，末尾包含 HR15、HR16。后续继续使用这份账本，不新建第二份动态账本。
- 本次只读，没有修改 P8 文件、执行测试、构建安装、启动服务、发出机器人任务、物理积分或修改 active。

**目前不是“全部只剩验证”。** 三条主要 Harness 反例已有软件修复；定位 frame 与反馈源时间问题仍可能需要修代码。完整运行、跨场景与 RSI 资格则需要各自证据。

## 2. 全局约束与判断标准

- 继续本轮明确指定的原 HR 分支，不自动合并共享 main、实验室分支或 Rust 改造；C13 合入审阅仍暂缓。
- 保留普通入口、选机、澄清、确认、原 Skill、完整 A→B→C→D→CH 工序、标定与控制权合同。
- 保留输入、身份、package/hash、源时间、已有碰撞与完成回执校验；不新增兜底、重试、门限、自动停机或替代策略。
- 不删除或覆盖历史失败；新检查使用新证据目录，不能原地重跑并覆盖旧 case。
- 不训练、不做 REAL、不下载模型或安装新依赖。复用现有环境，不热改或停止无关服务。
- 本文件不启动任何运行。进入运行阶段时，核当时 owner、活动发布与原物理锁；独立新 case、实际计数与结算沿现行规则。资源文件保留预算路径，但旧历史上限不自动恢复，须按现行规则和有效用户裁定核定。
- 软件通过、正常安装、角色装配、任务受理、真实执行、业务目标满足及独立采用资格分别报告。

**重点反例：** 新旧 Assignment 的迟到结果；旧释放事件与新 holding；确认前计划变化和已受理后跟踪失败；单机 frame 的时间/版本/质量断裂；试验专用版本被误当正式可采用版本。各自复用已有回归，不只报一个绿色集合。

## 3. 工作线 A：当前候选问题闭环与运行复验

### A1. 先修离线检查与回放调用的参考帧合同

**已确证：** GaitPoseFilter.__init__(profile, *, base_frame) 要求显式参考帧。生产 attach_navigation_frames 已用 description.frame('locomotion') 传入；test_gait_pose_filter.py 的三行构造代码（共四次构造）和 bag_replay.py::shadow_replay 仍漏传。HR14 的这七项旧失败不在 HR16 的 342 项集合中。

**涉及文件：**

- src/robot_app/robot_app/modules/spatial_runtime/domain/navigation/filter.py：保留构造合同与输入校验。
- src/robot_app/robot_app/modules/spatial_runtime/infrastructure/ros/navigation_frame.py：复用现有本体 frame 来源。
- tests/unit/test_gait_pose_filter.py：补齐夹具真实参考帧；原因果性、预热、质量与重置断言不变。
- tools/navigation_visualization/bag_replay.py：离线回放调用适配，不能写死为另一本体的 frame。

**步骤：**

- [x] 固定当前构造签名、所有调用者及 HR14 原 7 项构造失败；先按原三个文件运行并保存红色结果。
- [x] 核回放入口已有的录包本体说明、Odometry.child_frame_id 或同源标定。选择能够证明来源的现有字段；若原录包没有参考帧，明确缺项，不推定默认值。
- [x] 先完成测试夹具的小改动；再单独完成 shadow_replay 的调用适配，同步其实际调用者。禁止给 GaitPoseFilter 增加默认 base_frame 来绕过合同。
- [x] 原三个文件应进入真正的滤波/变换断言；若还有失败，逐条分析，不改预期凑全绿。
- [x] 回放最小检查须验证输出变换的 source_frame 等于本录包的参考帧，缺项仍明确拒绝，不启动 Viewer 或物理。

**完成证明：** 夹具和回放工具使用可追溯参考帧，原算法与拒绝语义不变。该步骤不能证明 HR13 单机导航超时已解决。

### A2. 分别定位导航 frame 与 F01 反馈延迟

**导航链：** 原定位输出 → attach_navigation_frames.process → GaitPoseFilter.update → NavigationFrameStore → navigation_runtime 的 inputs.check / solver.tick → wait_for_navigation_frame。

**已知事实：** HR14 保存的 12 条 R4 公共位姿均为 pose_is_ok=true，但不是完整内部 frame 历史。原有 debug 发布已包含 stamp_ns、epoch、map_revision、status、reset_reason、age_ns 等，不应先新增一套诊断框架。

- [ ] 对 HR13 单机 case a3fe 保存输入制作时间线：定位源戳、quality、epoch、map、filter reset、READY/WARMING、匹配区间与导航读取时刻。
- [ ] 复用原 navigation debug、原始 odom/质量消息与 NavigationFrameStore；缺失段标 NOT_COVERED，不用插值或世界真值补历史。
- [ ] 只有原输入可复现后，才在生产者、绑定或匹配消费处做一项最小修改。保留原预热、年龄、间隔、截止和错误顺序。
- [ ] 若现存记录不足，先交付缺失字段清单；在后续独立 SIM case 采集原有 debug 流，不凭猜测改算法。

**F01 单列：** 旧 R3 正常执行的 205 ms 源龄，与新 case R4 退役后的 215 ms 不是同一个根因。HR13 发布→SAL 接收统计是墙钟传输统计，不能替代源龄判定。

- [ ] 沿 NamedSalSession.snapshot 的实际输入，关联原生发布、四流聚合、SAL 完整接收、读取时钟及 retire 时间；统一 robot/instance/epoch/source stamp 后比较。
- [ ] 检查迟到发生在生产、传输、配对、调度还是时钟读取。复用原证据与 rejection 回归；新四机没复现只能记“未复现”。
- [ ] 有确证反例才修其根因。原 200 ms 条件不放宽，不补旧样本，不新增重试。

**完成证明：** 每个问题有因果链和失败输入对照；不能以“没有报错”或后续恢复超时替代首因结论。

### A3. 正常安装本次实际候选，完成安装版与六角色检查

- [ ] 冻结 A1/A2 后的实际提交、干净工作区与差异；未修复项明确保留，不把 2820bcef 标签贴到新字节上。
- [ ] 复用 HR13 的正常前端/Viewer 构建、wheel 安装、路径迁移和六角色工具；继承匹配的 app310/app312、原生库、模型、Skill、标定和持久 OperatorConfig 来源。
- [ ] 校验安装实际加载文件及 ABI；不得拿源码测试替代安装版，不使用临时测试参数覆盖生产设置。
- [ ] 运行最小相关安装检查和原六角色零积分检查；核 0 物理步、角色清理，以及无未授权模型任务。
- [ ] 使用固定 HR02/HR16 输入重做完整四机发布字节对照，原 480443 字节基线保留。

**完成证明：** source → build → install → role release 的身份链完整。仅生成未激活候选，不自动切 active。

### A4. 复验普通交互和确认回执

- [ ] 用原普通网页文字入口完成“开始工装加工 → 所有机器人 → 预览 → 确认”，保存任务、plan、revision/hash、mission、Assignment 和 execution 关联。
- [ ] 验证缺选机/缺对象仍澄清、明确选中忙碌机器人仍按原合同处理；不使用内部 Planner 调用替代普通入口。
- [ ] 验证预览变化时明确返回原 reason 且 dispatch=0；已经接受后查询失败保留 accepted/mission_id 和 tracking_error；真正未知回执不自动重派。
- [ ] 语音单独记录：P8 麦克风、唤醒、ASR、原任务链、TTS/播放分别核验。用户此前允许先用打字，不将文字验收算为真实麦克风验收；现场语音阶段再提示用户配合。

**完成证明：** 输入接受、任务接受、执行启动和执行结果各有对应证据，拒绝原因可到达用户。

### A5. 独立运行完整工序及控制分支

- [ ] 运行前确认不影响其他会话，按现行规则登记独立 case。完整四机保留 52 节点、116 目标及原资源关系，不以单机代替四机。
- [ ] 保存每机导航、按键、设备周期、同件抓取/释放/最终支撑、返航回执，使用 TeamVerifier 原业务目标验收；不能只看页面或退出码。
- [ ] 暂停、取消、改单机、下一轮分别固定触发时机和预期；不同路径独立取证，已失败 case 不自动重跑。
- [ ] 持物取消必须真正进入抓取/持物窗口，再比对原生 holding、RobotApp 查询、AssignmentCallbacks、ExecutionResults 与 MissionRepository。未到窗口只能记 BLOCKED。
- [ ] 检查 CANCELED 与 STOP_PENDING 的区分、旧释放不清新持物、设备/物料义务未清算前继续保留。
- [ ] 下一轮验证“完成前排队”和“全场完成后新轮次”两条；过期预览拒绝后通过原入口重新生成和确认，不后台补发旧请求。
- [ ] 关闭后分别核 STOP 受理、进程退出、实际步数、角色清理与任务结果；F05 旧异常保留。

**完成证明：** 当前安装候选的普通全流程和各控制分支各自有结果；失败列首因、影响和剩余责任。任一路径未覆盖都不写“所有任务通过”。

## 4. 工作线 B：复用与改进资格分别取证

### B1. 第二场景复用合同核对，不替另一分支开发

**目的：** 证明工装构造与公共生命周期分开后，第二场景能够使用相同 Harness 合同；不是仅凭架构图宣布通用化。

- [ ] 先只读固定实验室或地勤分支快照、任务构造入口和公开接口，不修改其活动源码。
- [ ] 对照 PlanningContext/enrich、SkillCatalog.get/read、PlanningService 生命周期、TeamRuntime、结果与责任接口，列“直接复用、需适配、尚未实现”。
- [ ] 优先选原场景已有、可离线编译的一条完整任务，核 robot_id、package_ref、参数、依赖、资源、目标、provenance 和版本身份。
- [ ] 若另一分支已换语言/公开协议，先记录合同差异和迁移边界；不把整个 main 合到 HR 分支，也不据此重写 RobotApp。
- [ ] 真正运行复用属于该场景独立验收；与维护该分支的工作协调后再执行。

**完成证明：** 可追溯的接口对应与真实编译对照。尚无第二场景运行证据时明确保留，不借工装通过替代。

### B2. RSI 完整工装独立验收与采用

**现有消费者：** HarnessService、PlanningExperiments、BusinessSessions、PlanningSkillVersions 和原验证/采用装配。沿原链，不另建一套验收总控。

- [ ] 固定 program、Planning Skill、业务目标与底层算法各自可改范围；本轮不扩展训练或操作算法。
- [ ] 核 baseline 与 candidate 是否具有相同完整工装目标、输入条件、版本身份和独立 case；旧两目标验收器不授予完整工装资格。
- [ ] 按已同意 SIM 范围关联控制权、输入合法性、已有碰撞检查、物料与设备剩余责任的原始回执；只汇总离线证据，不加在线门限或停机。
- [ ] 核独立验收报告的生产者、引用哈希、验证/采用消费者及适用范围；缺证据继续 UNKNOWN。
- [ ] 保留 VALIDATION_TRIAL_ONLY 不能 rollback 成 active 的合同；合法 baseline 和历史 ADOPT 回滚仍按原资格处理。

**完成证明：** 独立完整目标和 SIM 证据覆盖允许原采用流程判断资格。普通 342 项、旧四机日常成功或新候选安装成功均不自动补资格；生产采用与合入另作明确决策。

## 5. 不与上述工作混算的收尾项

**冻结来源：** 原 565 项中 102 项漂移；97 项字节匹配既有接受依据，5 项后改动继续逐项说明，其中 4 项有精确授权粒度限制。原两个 checker 仍失败，409/409 归档匹配不代表源码授权全通过。不刷新旧摘要凑 PASS。

**F04 摘要 execution_id：** 先核公共摘要的消费者需要哪个执行身份，再决定接口变动；不是把某个底层 execution_id 随意填到任务摘要。保留为独立讨论，不混入导航或责任修复。

**C13：** 合入审阅仍暂缓。本方案不自动推送、合 main、切 active；后续网站更新依据新的明确结果，不改历史页面来消除失败。

## 6. 首个执行小步与原检查入口

下一步先执行 A1，证据目录建议新建为 /home/lenovo/harness-refactor/evidence/HR17-navigation-frame-contract-YYYYMMDD。名字是拟议的新目录；本轮尚未在 P8 创建。

核对命令（只读）：

```bash
ssh p8
cd /home/lenovo/harness-refactor/source
git branch --show-current
git rev-parse HEAD
git status --short
git grep -n GaitPoseFilter -- src tests tools
```

复用已保存的原容器参数和镜像，不安装依赖：

- HR14 原完整命令：/home/lenovo/harness-refactor/evidence/HR14-offline-boundaries-20261208/navigation-frame-checks/command.json。
- HR16 最终检查命令：/home/lenovo/harness-refactor/evidence/HR16-closeout-20261212/integration/command.sh。
- 两者用于读取和派生新检查，不能原样执行覆盖历史 /evidence 输出。新目录、容器名和输出路径换成本轮身份，依赖镜像与 mounts 保持实际匹配。

容器内首轮最小检查对象已经存在：

```bash
python3 -m pytest -q -p no:cacheprovider --import-mode=importlib \
  tests/unit/test_gait_pose_filter.py \
  tests/unit/test_navigation_frame.py \
  tests/unit/test_navigation_command_frame.py
```

后续按实际改动加入原 wait、spatial 输入与 SAL rejection 检查；不预先用宽泛全仓结果覆盖未纳入失败。普通发布对照复用 HR16 integration 的固定输入和完整命令。

## 7. 每小步必须交付什么

1. 修改前：原问题、准确调用边界、反例输入、当前源码/安装身份。
2. 修改后：实际 diff、从什么变成什么、保留的输入/控制/失败合同。
3. 证据：最小原检查、必要新反例的红绿、四机发布对照及失败清单。
4. 状态：软件已修、安装已核、运行已验、仍 BLOCKED/UNKNOWN 分开。
5. 记录：新证据目录、提交与实际运行 case，追加原唯一账本；历史资料不覆盖。

原方案编写时完成的是PDF、讲稿和只读核查。后续执行已完成A1及安装版/六角色检查；运行取证和资格边界见本页最新记录，不能将上方旧快照当作当前运行状态。


## 2026-12-14 运行闭案后的下一项

先复用现有只读capture_factory_streams.py保留滚动inode，配合原生NavState、IMU、导航debug，对齐publish→wire接收→native质量→frame→能力请求。当前闭案捕获无法找回已轮转的首异常前段；已有异常先离线分析，不直接重跑旧case。尚无足够证据将根因确定到生产、传输或消费端，因此本轮没有猜测修改算法/质量阈值。

取消公共HOLD_OBJECT与较晚native STOP OPEN不是同一瞬时，不能宣称完整持物清算已通过；须保留放置RELEASE及最终处置的独立核对。四号失败使成功后队列不下发；新请求的上下文容量拒绝保留，不能算下一轮成功。
