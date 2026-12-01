# 04 RobotApp公开请求与本地任务

代码快照：main `f08a69fee82977631da3e74e834739315a14a504`。本章是源码阅读与教学说明，不是P8运行报告。

<!-- claim:claim.impl.w09.04-robot -->
## RobotApp大架构：公开入口、任务推进、能力和本体执行

**工程解释**　每台机器人的RobotApp接收上层明确委托，管理本机步骤和状态，把能力目标交给已绑定provider，再通过控制权与本体接口执行。G1、G2、M20共用这一骨架，但分别装配本体驱动、资源和可用能力；不是每种机型另写一套上层系统。

| 职责区 | 模块 | 接受什么、交出什么 |
| --- | --- | --- |
| 公开边界 | RobotNode、CapabilityEndpoints、Context端点 | ROS任务/能力请求 → 受理、进度、结果、状态查询 |
| 单机任务 | LocalTaskRuntime | Assignment/TaskStep依赖 → 当前步骤的类型化能力请求 |
| 能力入口 | CapabilityRouter | capability_id、目标、身份 → 对应provider执行及反馈 |
| 领域实现 | Spatial、Navigation、Manipulation、Coordination | 地图/导航/操作/同步目标 → 领域结果与剩余责任 |
| 本地控制 | MotionCoordinator、ActionExecutor、BodyGateway | 租约与运动参考 → 经过准入的本体读写 |
| 本体和观测 | backend、HAL/SAL、SensorAdapters；独立感知会话 | 设备/模型/测量 → 本机状态与可追溯观测 |

### 同一段过程，两个不同视角

“Assignment调用链”描述委托怎样走；“ExecuteAssignment”是跨SystemApp和RobotApp的公开Action合同。它们不是两个并列软件模块。下面按一个过程读：RobotClients发送Action → RobotNode解码 → tasks.submit → LocalTaskRuntime选就绪步骤 → router.execute_goal → provider反馈 →任务终态回System。

另一条入口是ExecuteCapability：调用方已经明确要执行一个能力，可直接发能力请求。它与Assignment不是每次都串行经过的两层网络请求。LocalTaskRuntime到Router通常是进程内调用；感知显示/会话另走独立HTTP路径。

### 输入外壳为何要分这么多层

`TaskAssignment`把执行上下文和步骤列表放在一起；`TaskStep`写步骤ID、依赖及选中的目标分支；`CapabilityRequest`才写明确能力及其目标。这里的步骤表是服务端编译、确认后交付的内容，RobotApp不会收到一段文本后自行生成任意任务图。

下面是固定消息的真实字段节选，只用于读结构，不是可直接提交的完整请求：

```text
# TaskAssignment.msg
embodied_interfaces/ExecutionContext context
embodied_interfaces/TaskStep[] steps

# TaskStep.msg（节选）
string step_id
string kind
string[] depends_on
embodied_interfaces/CapabilityRequestV2 capability
uint8 capability_version
```

`depends_on`回答先等谁完成；`bind_from`进一步声明要消费哪个前序结果，例如把接近快照交给抓取，或把持物上下文交给展示。依赖顺序不等于结果绑定，更不等于控制权已经转移。后续字段窗口可以沿原类型继续查阅。

依据：[run_robot](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/robot_app/robot_app/startup.py#L101-L199)；[src/robot_app/robot_app/ros_node.py](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/robot_app/robot_app/ros_node.py#L1-L383)；[registry.py](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/robot_app/robot_app/backends/registry.py#L1-L61)；[Robot](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/robot_app/robot_app/assembly.py#L7-L144)；[src/robot_app/robot_app/modules/local_task_runtime/runtime.py](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/robot_app/robot_app/modules/local_task_runtime/runtime.py#L1-L199)；[src/robot_app/robot_app/modules/local_task_runtime/application/dispatch.py](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/robot_app/robot_app/modules/local_task_runtime/application/dispatch.py#L1-L120)；[CapabilityEndpoints](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/robot_app/robot_app/capability_ros_node.py#L17-L134)；[src/robot_app/robot_app/modules/local_task_runtime/lifecycle/router.py](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/robot_app/robot_app/modules/local_task_runtime/lifecycle/router.py#L1-L300)；[wire_version](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/robot_app/robot_app/capability_versions.py#L2-L23)；[src/system_app/system_app/modules/team_runtime/infrastructure/ros/clients.py](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/system_app/system_app/modules/team_runtime/infrastructure/ros/clients.py#L1-L226)；[CoordinationRuntime](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/robot_app/robot_app/modules/coordination_runtime/runtime.py#L62-L452)；[src/embodied_interfaces/msg/TaskStep.msg](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/embodied_interfaces/msg/TaskStep.msg#L1-L14)；[src/embodied_interfaces/msg/TaskAssignment.msg](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/embodied_interfaces/msg/TaskAssignment.msg#L1-L2)；[src/embodied_interfaces/msg/ExecutionContext.msg](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/embodied_interfaces/msg/ExecutionContext.msg#L1-L6)。

<!-- claim:claim.impl.robot.01 -->
## 同一个公开骨架配不同机器人

**源码观察**

run_robot读取显式profile，先处理静态模型与配置，再组装Robot和RobotNode。RobotNode建立任务、能力、状态、证据和上下文端点。不同本体的driver创建不同device/state/executor资源，但上层使用共同任务入口；本轮没有启动这些进程。

来源：[run_robot](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/robot_app/robot_app/startup.py#L101-L199)；[src/robot_app/robot_app/ros_node.py](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/robot_app/robot_app/ros_node.py#L1-L383)；[registry.py](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/robot_app/robot_app/backends/registry.py#L1-L61)；[Robot](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/robot_app/robot_app/assembly.py#L7-L144)。

<!-- claim:claim.impl.robot.02 -->
## 两种不同粒度的公开调用

**源码观察**

ExecuteAssignment提交一组TaskStep，由LocalTaskRuntime按依赖和步骤状态推进。ExecuteCapability提交一个明确能力请求，由CapabilityRouter处理readiness、execution_id、运动租约和provider.start。任务被Action接收，后续submit或provider仍可能失败。

来源：[src/robot_app/robot_app/ros_node.py](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/robot_app/robot_app/ros_node.py#L1-L383)；[src/robot_app/robot_app/modules/local_task_runtime/runtime.py](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/robot_app/robot_app/modules/local_task_runtime/runtime.py#L1-L199)；[src/robot_app/robot_app/modules/local_task_runtime/application/dispatch.py](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/robot_app/robot_app/modules/local_task_runtime/application/dispatch.py#L1-L120)；[CapabilityEndpoints](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/robot_app/robot_app/capability_ros_node.py#L17-L134)；[src/robot_app/robot_app/modules/local_task_runtime/lifecycle/router.py](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/robot_app/robot_app/modules/local_task_runtime/lifecycle/router.py#L1-L300)。

<!-- claim:claim.impl.robot.03 -->
## V2、V3、V4、V5不能拼成一个消息

**源码观察**

无后缀ExecuteCapability使用V2；另有_v3/_v4/_v5以及配套assess/get_execution。V3包含扩展操作槽；V4是按钮操作目标；V5是coordination.auto_task目标。TaskAssignmentV5和TaskStepV5在旧任务外壳上增加V5槽，RobotClients检测步骤schema_version选择execute_assignment_v5。字段的完整展开见接口卡。

来源：[wire_version](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/robot_app/robot_app/capability_versions.py#L2-L23)；[src/system_app/system_app/modules/team_runtime/infrastructure/ros/clients.py](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/system_app/system_app/modules/team_runtime/infrastructure/ros/clients.py#L1-L226)；[src/robot_app/robot_app/modules/local_task_runtime/lifecycle/router.py](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/robot_app/robot_app/modules/local_task_runtime/lifecycle/router.py#L1-L300)；[CoordinationRuntime](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/robot_app/robot_app/modules/coordination_runtime/runtime.py#L62-L452)。

<!-- claim:claim.impl.robot.04 -->
## 执行终态之后可能仍有责任

**源码观察**

CapabilityRouter验证provider反馈的context、capability_id和execution_id。只有终态remaining_responsibility为NONE等相应条件成立，才能释放当前执行租约；HANDOFF_PENDING、HOLD_OBJECT、HOLD_DISPLAY或STOP_PENDING仍要处理。coordination能力不取得运动租约，也不提供任意远端接管。

来源：[src/robot_app/robot_app/modules/local_task_runtime/lifecycle/router.py](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/robot_app/robot_app/modules/local_task_runtime/lifecycle/router.py#L1-L300)；[CoordinationRuntime](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/robot_app/robot_app/modules/coordination_runtime/runtime.py#L62-L452)；[Robot](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/robot_app/robot_app/assembly.py#L7-L144)。

## 本章接口入口

- [ExecuteAssignment](interfaces.md#impl-robot-execute-assignment) · `impl.robot.execute-assignment`
- [ExecuteAssignmentV5](interfaces.md#impl-robot-execute-assignment-v5) · `impl.robot.execute-assignment-v5`
- [ControlAssignment](interfaces.md#impl-robot-control-assignment) · `impl.robot.control-assignment`
- [ExecuteCapability](interfaces.md#impl-robot-execute-capability) · `impl.robot.execute-capability`
- [ExecuteCapabilityV3](interfaces.md#impl-robot-execute-capability-v3) · `impl.robot.execute-capability-v3`
- [ExecuteCapabilityV4](interfaces.md#impl-robot-execute-capability-v4) · `impl.robot.execute-capability-v4`
- [ExecuteCapabilityV5](interfaces.md#impl-robot-execute-capability-v5) · `impl.robot.execute-capability-v5`
- [LocalTaskRuntime 到能力路由](interfaces.md#impl-robot-local-dispatch) · `impl.robot.local-dispatch`
- [V5 peer 任务同步](interfaces.md#impl-provider-coordination) · `impl.provider.coordination`

## 阅读边界

本章核对公开入口、主要委托链和配置条件；不声称枚举每个算法内部函数。源码存在、配置装配路径已阅读与实际运行验收分开记录。所有本轮接口runtime为not_run，P8为未核实。

<!-- claim:claim.impl.r03.delta-04-robot -->
## 公开任务控制与故障扩展

**源码观察 · 固定 main f08a69fee829**

每台RobotApp保留公开任务与版本化能力边界。单机故障操作复用ControlAssignment的command_json/receipt_json，新增QUIESCE、RELOCK、STATUS语义，没有创造新的ROS srv类型。

普通assignment控制有assignment_id/expected_revision要求；故障扩展分支按自身允许字段和control_id去重，不能把普通分支全部约束套到故障分支。感知仍按已追踪的独立HTTP会话理解，不因图上需要对称而补造Router→Perception调用。

依据截图：[boundary_control.py · (file)](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/robot_app/robot_app/modules/local_task_runtime/application/boundary_control.py#L1-L318)。
