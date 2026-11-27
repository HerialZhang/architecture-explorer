# Harness怎样把推理接到执行

Harness可以理解为模型周围组织观察、调用和执行记录的运行机制。学习它时，先问每一部分保存或传递什么，再问它怎样帮助下一次决定。

本章依据 arXiv 2611.18359v1。作者观点、工程解释和教学示例分别标注。图中的概念接口编号由本网站命名，原文没有规定具体网络端点。

<!-- claim:claim.paper.03-harness.five -->
## 五个核心职责各自解决什么问题

**作者观点**　论文列出五项核心职责：上下文管理把不断变化的信息组织成模型输入；工具接口提供合适抽象层级的能力；规划维持并修订任务计划；记忆保留窗口之外的信息并允许更新；验证根据证据判断效果。一个长任务不能只在开头生成计划，之后就盲目执行。

依据：[模型与Harness五项职责](https://arxiv.org/html/2611.18359v1#S2.SS1.SSS0.Px1.p2.1)；[Harness核心与增强项](https://arxiv.org/html/2611.18359v1#S3.T1)。

<!-- claim:claim.paper.03-harness.context -->
## 上下文至少覆盖世界 用户和本体

**作者观点**　世界上下文包含对象、位置、关系及观测来源与时间；用户上下文包含偏好、习惯和承诺；本体上下文包含几何、运动学、标定、当前状况以及技能和控制接口描述。上下文是从部分、带噪、会老化的观测构建的，不能假定系统能随时直接读取完整真实世界。

依据：[世界 用户 本体上下文](https://arxiv.org/html/2611.18359v1#S3.SS3.SSS0.Px1.p1.1)；[Embodied S2定义与辨认标准](https://arxiv.org/html/2611.18359v1#S3.SS1)。

<!-- claim:claim.paper.03-harness.memory -->
## 当前上下文与持久记忆不是一回事

**作者观点**　模型当前输入容量有限。Harness需要在窗口外存储、检索、更新和使信息失效；模型则判断什么值得记、某段记忆现在是否仍适用。较长上下文可能帮助单次任务，但不能自动解决跨会话状态、计算延迟和旧事实更新问题。

依据：[超出上下文窗口的记忆](https://arxiv.org/html/2611.18359v1#S3.SS3.SSS0.Px2.p1.1)；[跨任务和会话状态](https://arxiv.org/html/2611.18359v1#S2.SS2.SSS0.Px3.p1.1)。

<!-- claim:claim.paper.03-harness.planner-verifier -->
## 规划与验证怎样相互接续

**工程解释**　可以把规划看成维护“接下来准备做什么”，把验证看成解释“哪些结果现在可以据以继续”。二者通过任务进展和证据联系。失败信号可以促成换目标、重新观察或询问；成功返回也仍可能需要效果检查。这是对论文职责关系的工程拆解，不是作者规定的一套固定函数签名。

依据：[模型与Harness五项职责](https://arxiv.org/html/2611.18359v1#S2.SS1.SSS0.Px1.p2.1)；[论文2.2 四个验证问题](https://arxiv.org/html/2611.18359v1#S2.I1.i5.p1.1)；[继续 重规划 询问或报告](https://arxiv.org/html/2611.18359v1#S2.I1.i6.p1.1)。

<!-- claim:claim.paper.03-harness.model-share -->
## 模型能力也依赖周围机制

**作者观点**　作者讨论知识、理解、推理、工具使用、记忆、跨本体、安全和效率八项能力。前三项主要来自基础模型，后几项需要模型和Harness共同完成。例如选择一个正确工具，还需要知道工具实际提供什么输入、坐标系与失败语义；不能只靠模型名字判断系统能力。

| 能力 | 在本文中的含义 |
| --- | --- |
| 知识 | 通用事实、程序和物理及本体相关知识 |
| 理解 | 判断当前世界、用户、本体与可观察边界 |
| 推理 | 选择和修订下一步，解释因果、失败与恢复 |
| 工具使用 | 决定是否调用、怎样给参数、怎样解释结果 |
| 记忆 | 使用当前看不到的信息，并判断何时修订 |
| 跨本体 | 在身体、动作空间或动力学变化后调整实现目标的方式 |
| 安全 | 在行动链中判断风险与后果，并与模型下方机制共同承担责任 |
| 效率 | 在有限时间与推理量内作出有效决定 |


依据：[基础模型与八项能力](https://arxiv.org/html/2611.18359v1#S3.SS2)。

<!-- claim:claim.paper.03-harness.augment -->
## 增强项不等于新增三个强制进程

**作者观点**　表1还列出Safety gate、Budget control和Self-improvement三个增强项。原文明确执行前检查既可以独立组织，也可以集成到工具接口或独立执行层。

依据：[Harness核心与增强项](https://arxiv.org/html/2611.18359v1#S3.T1)；[模型外的既定检查职责](https://arxiv.org/html/2611.18359v1#S3.SS3.SSS0.Px4.p1.1)。

<!-- claim:claim.paper.03-harness.augment-reading -->
## 增强职责与具体改动如何区分

**工程解释**　可以把增强项理解为可能需要组织的责任，而不是作者要求的三个固定进程。把它们对应到具体项目，仍要查看已有执行层承担了什么；不能仅因论文出现这些名称就推出新增服务、阈值或自动改写功能的结论。

依据：[Harness核心与增强项](https://arxiv.org/html/2611.18359v1#S3.T1)；[模型外的既定检查职责](https://arxiv.org/html/2611.18359v1#S3.SS3.SSS0.Px4.p1.1)。

<!-- claim:claim.paper.03-harness.tour-context -->
## 同一句下一站需要哪些信息

**教学示例**　访客说“下一站”。教学上可把当前已完成讲解、待确认问题和计划下一站放入上下文，把过去参观记录留在记忆中，把本轮任务进展交给规划与验证。这些是解释职责的假设数据，不是对当前项目状态存储字段的声明。

## 关联内容

架构对象：`paper.s2.foundation-model`、`paper.s2.harness`、`paper.s2.context`、`paper.s2.tool-interface`、`paper.s2.planner`、`paper.s2.memory`、`paper.s2.verifier`。

接口：`paper.interface.context-to-model`、`paper.interface.decision-proposal`、`paper.interface.plan-update`、`paper.interface.memory-write`、`paper.interface.memory-retrieve`、`paper.interface.verification-verdict`、`paper.interface.invoke-capability`。

视图：`view.paper.harness`。
