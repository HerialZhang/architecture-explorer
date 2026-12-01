# 03 机器人注册、能力与公共上下文

代码快照：main `f08a69fee82977631da3e74e834739315a14a504`。本章是源码阅读与教学说明，不是P8运行报告。

<!-- claim:claim.impl.w09.03-registry-context -->
## 目录、当前事实、证据和记忆各存什么

**工程解释**　SystemApp分派前要同时问两个问题：“哪台机器人声明能做？”和“它现在具备条件吗？”前者靠能力/技能目录，后者还要看实例、资源和当前事实。

| 信息 | 解决什么问题 | 为什么不能互换 |
| --- | --- | --- |
| RobotDescriptor / 能力目录 | 当前连接的是谁、提供什么合同 | 合同有名字不代表provider已装配且ready |
| ContextFact / ContextStore | 这份事实来自谁、何时采样、现在是否有效 | 旧定位或旧实例的数据不能作为当前位置 |
| EvidenceStore | 哪次任务/步骤产生了什么记录 | 收到日志不代表日志证明了业务效果 |
| KnowledgeMemory | 哪些知识需要跨任务回读 | 长期知识不能替代当前观测与有效期 |

例如机器人更换了运行实例：即使robot_id没有变，instance_id变化也应使旧上下文失效。定位事实不仅要有坐标，还要带源时间、地图/代次和有效性。System收到消息的时刻只是received时间，不能当作雷达真正观测的时刻。

读能力报告时依次看：defined（合同存在）、implemented（实现声明）、enabled（配置启用）、ready/admissible（当前可用及准入）、reasons（为何不可用）。这些维度帮助定位缺的是算法、配置、设备还是运行输入，不是同一个绿色状态。

依据：[src/system_app/system_app/modules/team_runtime/infrastructure/ros/clients.py](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/system_app/system_app/modules/team_runtime/infrastructure/ros/clients.py#L1-L226)；[CapabilityRegistry](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/system_app/system_app/modules/capability_registry/runtime.py#L10-L45)；[registration.py](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/system_app/system_app/modules/capability_registry/application/registration.py#L1-L48)；[ContextStore](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/system_app/system_app/modules/context_store/runtime.py#L9-L46)；[ProviderBinding](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/robot_app/robot_app/provider_binding.py#L20-L67)；[capability_catalog.py](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/embodied_core/embodied_core/capability_catalog.py#L1-L37)；[system_context.py](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/embodied_core/embodied_core/system_context.py#L1-L41)；[RobotContextEndpoint](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/robot_app/robot_app/robot_context_ros.py#L12-L76)；[RobotContextClient](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/system_app/system_app/modules/team_runtime/infrastructure/ros/context.py#L16-L108)；[validity.py](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/system_app/system_app/modules/context_store/domain/validity.py#L1-L33)；[KnowledgeMemory](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/system_app/system_app/modules/knowledge_memory/runtime.py#L15-L146)；[EvidenceStore](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/system_app/system_app/modules/evidence_store/runtime.py#L9-L14)。

<!-- claim:claim.impl.registry-context.01 -->
## 注册来自显式身份和活性

**源码观察**

RobotClients按配置的robot_id与namespace建立连接，订阅RobotStatus。CapabilityRegistry校验标识和实例，记录接收时间，保留已退役实例；实例变化会使ContextStore清掉该机器人旧事实。在线目录不拥有机器人运动控制权。

来源：[src/system_app/system_app/modules/team_runtime/infrastructure/ros/clients.py](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/system_app/system_app/modules/team_runtime/infrastructure/ros/clients.py#L1-L226)；[CapabilityRegistry](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/system_app/system_app/modules/capability_registry/runtime.py#L10-L45)；[registration.py](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/system_app/system_app/modules/capability_registry/application/registration.py#L1-L48)；[ContextStore](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/system_app/system_app/modules/context_store/runtime.py#L9-L46)。

<!-- claim:claim.impl.registry-context.02 -->
## 有名字不等于能执行

**源码观察**

能力目录区分defined、implemented、enabled、ready及reasons。ProviderBinding读取本体结构、模块配置、provider和资源评估；没有provider时可返回PROVIDER_NOT_BOUND。GetEmbodimentStatus还携带模型/资源/模块报告，System核对model_identity后才使用相应执行身份。

来源：[ProviderBinding](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/robot_app/robot_app/provider_binding.py#L20-L67)；[src/system_app/system_app/modules/team_runtime/infrastructure/ros/clients.py](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/system_app/system_app/modules/team_runtime/infrastructure/ros/clients.py#L1-L226)；[registration.py](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/system_app/system_app/modules/capability_registry/application/registration.py#L1-L48)；[capability_catalog.py](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/embodied_core/embodied_core/capability_catalog.py#L1-L37)。

<!-- claim:claim.impl.registry-context.03 -->
## 公共上下文是有来源的事实

**源码观察**

ContextFact包含key/value、producer、robot_id、instance_id、source_stamp、received_ns、revision、epoch、origin和validity。GetRobotContext只接受明确字段集。System客户端核对这些字段及响应missing/available一致性；ContextStore.snapshot进一步按有效期取快照。收到数据的时间不是传感器采样时间。

来源：[system_context.py](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/embodied_core/embodied_core/system_context.py#L1-L41)；[RobotContextEndpoint](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/robot_app/robot_app/robot_context_ros.py#L12-L76)；[RobotContextClient](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/system_app/system_app/modules/team_runtime/infrastructure/ros/context.py#L16-L108)；[validity.py](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/system_app/system_app/modules/context_store/domain/validity.py#L1-L33)；[ContextStore](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/system_app/system_app/modules/context_store/runtime.py#L9-L46)。

<!-- claim:claim.impl.registry-context.04 -->
## 当前事实、知识和运行证据分开

**工程解释**

ContextStore让规划器看到“此刻哪些信息可用”；KnowledgeMemory保存可回读知识；EvidenceStore保存这次发生了什么。历史定位成功或上一版本模型配置不会自动变成当前实例的有效spatial事实。本网站分别说明这三类职责，避免把它们合成一个“状态库”。

来源：[ContextStore](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/system_app/system_app/modules/context_store/runtime.py#L9-L46)；[KnowledgeMemory](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/system_app/system_app/modules/knowledge_memory/runtime.py#L15-L146)；[EvidenceStore](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/system_app/system_app/modules/evidence_store/runtime.py#L9-L14)。

## 本章接口入口

- [RobotStatus 心跳](interfaces.md#impl-registry-robot-status) · `impl.registry.robot-status`
- [GetCapabilities](interfaces.md#impl-registry-get-capabilities) · `impl.registry.get-capabilities`
- [GetEmbodimentStatus](interfaces.md#impl-registry-get-embodiment) · `impl.registry.get-embodiment`
- [GetRobotContext](interfaces.md#impl-context-robot-facts) · `impl.context.robot-facts`
- [ContextStore.snapshot](interfaces.md#impl-context-snapshot) · `impl.context.snapshot`

## 阅读边界

本章核对公开入口、主要委托链和配置条件；不声称枚举每个算法内部函数。源码存在、配置装配路径已阅读与实际运行验收分开记录。所有本轮接口runtime为not_run，P8为未核实。

<!-- claim:claim.impl.r03.delta-03-registry-context -->
## 当前事实的身份和时间不因恢复而消失

**源码观察 · 固定 main f08a69fee829**

原公开ROS契约目录在本次比较区间没有路径变化。RobotContextClient对限定的反馈陈旧原因，可短暂沿用同instance/epoch的既有有效事实800ms；它保留旧时间戳，不是新定位观察。

新run、故障复位、模型或地图变化仍需各自身份与有效性判断。注册能力、类存在、启动配置和当前运行可用是四个不同问题。

依据截图：[RobotContextEndpoint](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/robot_app/robot_app/robot_context_ros.py#L12-L76)；[RobotContextClient](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/system_app/system_app/modules/team_runtime/infrastructure/ros/context.py#L16-L108)；[system_context.py](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/embodied_core/embodied_core/system_context.py#L1-L41)；[GetRobotContext.srv](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/embodied_interfaces/srv/GetRobotContext.srv#L1-L8)。
