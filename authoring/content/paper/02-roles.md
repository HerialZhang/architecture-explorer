# S2 S1 S0与整体架构

这三个名称首先是责任划分。判断一个模块属于哪种职责，要看它作出的决定和承担的任务，而非只看名称、模型大小或调用频率。

本章依据 arXiv 2611.18359v1。作者观点、工程解释和教学示例分别标注。图中的概念接口编号由本网站命名，原文没有规定具体网络端点。

<!-- claim:claim.paper.02-roles.s2 -->
## S2负责选择行动并判断结果

**作者观点**　S2理解用户意图、考虑目标与约束、组织技能或工具，并依据结果修改后续决定。原文要求两类决定都能从外部辨认：一类决定下一步怎样推进，另一类根据证据判断步骤或任务是否达到目标。只有规划、没有结果判断的模块承担了部分S2职责。一个单纯打分的成功检测器提供证据，是否据此结束任务仍由别处决定。

依据：[S2决策职责](https://arxiv.org/html/2611.18359v1#S2.SS1.SSS0.Px1.p1.1)；[Embodied S2定义与辨认标准](https://arxiv.org/html/2611.18359v1#S3.SS1)。

<!-- claim:claim.paper.02-roles.embodied -->
## Embodied S2包含模型与Harness

**作者观点**　论文中的Embodied S2特指基础模型和具身Harness共同承担上述责任的实现。模型提供知识、理解和推理；Harness准备上下文、维护计划与记忆、暴露工具并支持执行和验证。功能判据可以分析传统规划器或行为树，但不能据此删去论文对Embodied S2实现方式的限定。

依据：[Embodied S2定义与辨认标准](https://arxiv.org/html/2611.18359v1#S3.SS1)；[模型与Harness五项职责](https://arxiv.org/html/2611.18359v1#S2.SS1.SSS0.Px1.p2.1)。

<!-- claim:claim.paper.02-roles.s1 -->
## S1提供技能 感知 规划和程序

**作者观点**　S1执行被委托的局部工作，范围包括动作策略、检测或姿态估计等感知、运动规划，以及S2生成并交由运行时执行的程序。一次调用可能组合多项能力，例如先感知、再规划、最后执行。S1不要求全部由神经网络实现，也不等于只放一个VLA模型。

依据：[S1可调用模块](https://arxiv.org/html/2611.18359v1#S2.SS1.SSS0.Px2.p1.1)。

<!-- claim:claim.paper.02-roles.s0 -->
## S0负责本体相关的本地实时控制

**作者观点**　S0接收控制目标，在本地循环中执行跟踪、平衡、机械臂控制或底盘控制，并反馈关节、接触等本体状态。它考虑本体动力学和控制限制，不等待S2每一次推理结束才维持控制。模型直接给S0目标时，这一本地循环仍然存在。

依据：[S0本体实时控制](https://arxiv.org/html/2611.18359v1#S2.SS1.SSS0.Px3.p1.1)；[三种执行路径](https://arxiv.org/html/2611.18359v1#S2.SS1.SSS0.Px4.p2.1)。

<!-- claim:claim.paper.02-roles.functional -->
## 功能层不等于固定的软件盒子

**作者观点**　一个模型可以承担多种职责，一种职责也可以跨多个模型和软件模块。决策频率不是定义标准：快的推理模块也可能承担S2，慢的网络模型也可能承担S2；速度决定它是否适用于某个物理任务。仅有隐向量输出时，也不能只凭“高层模型”的名字判定它具有可辨认的S2决策。

依据：[功能职责划分](https://arxiv.org/html/2611.18359v1#S2.SS1.p1.1)；[Embodied S2定义与辨认标准](https://arxiv.org/html/2611.18359v1#S3.SS1)。

<!-- claim:claim.paper.02-roles.monitor -->
## 实时事件监测位于三层旁边

**作者观点**　事件监测持续关注用户、本体和环境变化。事件可能使当前任务需要改变时，它中断或通知S2；需要立即反应时，它依据预定义规则触发S0的保护响应。该职责与S2的目标推理并行，不能把它画成必须等S2调用才工作的工具。

依据：[实时事件监测](https://arxiv.org/html/2611.18359v1#S2.SS1.SSS0.Px4.p1.1)。

<!-- claim:claim.paper.02-roles.actors -->
## 整体图怎样处理外部参与者

**工程解释**　用户、机器人本体和物理世界在图中是外部参与者，S2/S1/S0是功能职责。事件监测也不是第四个推理层。图数据使用对象类别区分这些含义，避免把所有方框误读成同一种软件服务；这属于本网站的制图表达。

依据：[功能职责划分](https://arxiv.org/html/2611.18359v1#S2.SS1.p1.1)；[实时事件监测](https://arxiv.org/html/2611.18359v1#S2.SS1.SSS0.Px4.p1.1)。

## 关联内容

架构对象：`paper.s2`、`paper.s2.foundation-model`、`paper.s2.harness`、`paper.s1`、`paper.s0`、`paper.event-monitor`、`paper.actor.user`、`paper.actor.body`、`paper.actor.world`。

接口：`paper.interface.context-to-model`、`paper.interface.invoke-capability`、`paper.interface.control-target`、`paper.interface.execution-feedback`、`paper.interface.event-interrupt`、`paper.interface.protective-response`。

视图：`view.paper.overview`。
