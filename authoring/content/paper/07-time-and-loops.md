# 时间约束与三种反馈循环

机器人面对一个持续变化的世界。控制、任务决策和版本改进解决不同时间跨度的问题，不能因为系统会反馈，就把它们都叫学习。

本章依据 arXiv 2611.18359v1。作者观点、工程解释和教学示例分别标注。图中的概念接口编号由本网站命名，原文没有规定具体网络端点。

<!-- claim:claim.paper.07-time-and-loops.rates -->
## 时间尺度说明怎样分工

**作者观点**　S0本地控制持续工作，S1控制技能在子任务内执行；感知和运动规划也可以按需调用。S2通常在任务结果、新观测、事件或用户输入到达时决策。原文引用的各种运行频率属于具体系统例子，不构成这三种职责的统一定义或所有本体的固定配置。

依据：[不同时间尺度](https://arxiv.org/html/2611.18359v1#S2.SS2.SSS0.Px1.p1.1)；[Embodied S2定义与辨认标准](https://arxiv.org/html/2611.18359v1#S3.SS1)。

<!-- claim:claim.paper.07-time-and-loops.deadline -->
## 推理质量必须考虑有效期限

**作者观点**　作者提出capped scaling：在有限决策期限内提高有效决策质量。物体滑动、抓取变化或环境改变时，迟到的正确答案也可能失去作用。更多推理并不总是更好的机器人行为，因此快速控制留在S1/S0，高层推理要考虑可用时间。

依据：[物理决策期限](https://arxiv.org/html/2611.18359v1#S3.SS4.SSS0.Px1.p1.1)。

<!-- claim:claim.paper.07-time-and-loops.age -->
## 观测年龄覆盖完整响应链

**作者观点**　评价部分把观测年龄定义为行动生效时刻减去该决定所依赖观测的采集时刻。它不仅包含模型推理，还包含相关的感知、传输、排队和执行延迟。跨设备测量需要同步时钟；只报告生成速度或模型耗时，不能完整说明物理响应。

依据：[评价原则与Harness Card](https://arxiv.org/html/2611.18359v1#S4.SS2)；[观测老化与部分可观测](https://arxiv.org/html/2611.18359v1#S3.SS4.SSS0.Px4.p1.1)。

<!-- claim:claim.paper.07-time-and-loops.three -->
## 三条反馈循环的对象不同

**作者观点**　感知运动循环关注行动怎样响应物理状态，主要位于S1和S0；规划循环关注结果之后怎样选择下一子目标，是S2的主要循环；演化循环关注下一次运行采用哪些能力与规则，可改变技能、提示、上下文规则、工具或权重。冻结模型也可能通过周围机制改进，固定程序也能实时响应。

依据：[感知运动 规划 演化循环](https://arxiv.org/html/2611.18359v1#S3.SS3.SSS0.Px5.p1.1)。

<!-- claim:claim.paper.07-time-and-loops.evolution -->
## 反应与跨任务改进需要不同证据

**工程解释**　机器人根据偏差修正一次动作，只说明当前控制在反馈。要说系统通过使用变得更好，需要证明保留的修改改善了后续工作，并检查原有能力。两种结论的对象、数据和评价范围不同；图中用不同循环表示，不给它们设置虚构频率。

依据：[感知运动 规划 演化循环](https://arxiv.org/html/2611.18359v1#S3.SS3.SSS0.Px5.p1.1)；[未来任务收益与既有能力保持](https://arxiv.org/html/2611.18359v1#S6.SS2.SSS4.p3.1)。

<!-- claim:claim.paper.07-time-and-loops.tour-time -->
## 导览中的三个时间跨度

**教学示例**　行走时平衡与跟踪属于局部反馈；展台讲解后决定下一站属于任务规划；把多次导览的经验整理成经验证的后续版本，才涉及演化。这个例子不表示项目已经启用训练、版本自改或跨任务学习。

## 关联内容

架构对象：`paper.s0`、`paper.s1`、`paper.s2.planner`、`paper.s2.verifier`、`paper.s2.memory`、`paper.evolution`、`paper.artifact.next-version`。

接口：`paper.interface.control-target`、`paper.interface.execution-feedback`、`paper.interface.plan-update`、`paper.interface.experience-record`、`paper.interface.version-evaluation`。

视图：`view.paper.feedback-loops`。
