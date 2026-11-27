# 从用户意图到验证结果的完整循环

一次调用结束以后，系统还要决定结果意味着什么。理解这一点，才能看清“动作执行器结束”和“用户任务完成”之间的距离。

本章依据 arXiv 2611.18359v1。作者观点、工程解释和教学示例分别标注。图中的概念接口编号由本网站命名，原文没有规定具体网络端点。

<!-- claim:claim.paper.05-agentic-loop.first-half -->
## 理解 决策 调用分别解决什么问题

**作者观点**　理解意图把明确要求、上下文和偏好组织成目标；决策选择下一子目标、能力、允许的目标或程序；调用则把决定落实成符合工具契约的参数。信息不足时，询问用户或补充观察同样是有效决定，不必先启动一个动作。

依据：[理解用户意图](https://arxiv.org/html/2611.18359v1#S2.I1.i1.p1.1)；[选择下一步](https://arxiv.org/html/2611.18359v1#S2.I1.i2.p1.1)；[按契约调用](https://arxiv.org/html/2611.18359v1#S2.I1.i3.p1.1)。

<!-- claim:claim.paper.05-agentic-loop.second-half -->
## 执行 验证 后续决策怎样闭合

**作者观点**　执行在委托契约内进行，局部控制在S2思考时继续工作。验证根据证据评价刚才发生的事情。之后，系统决定继续、重新规划、询问或报告；这一步把结果变成后续行为，因此循环不是简单的“规划完后播放脚本”。

依据：[执行与局部控制](https://arxiv.org/html/2611.18359v1#S2.I1.i4.p1.1)；[论文2.2 四个验证问题](https://arxiv.org/html/2611.18359v1#S2.I1.i5.p1.1)；[继续 重规划 询问或报告](https://arxiv.org/html/2611.18359v1#S2.I1.i6.p1.1)。

<!-- claim:claim.paper.05-agentic-loop.four -->
## 四个问题必须分别理解

**作者观点**　第一，目标请求是否被接受；第二，执行是否终止；第三，是否有证据表明预期物理效果成立；第四，该效果是否满足用户意图。终止可能意味着完成、失败或取消，成功的工具返回也只是中间证据。检测器给出的分数，仍需要被任务层解释。

依据：[论文2.2 四个验证问题](https://arxiv.org/html/2611.18359v1#S2.I1.i5.p1.1)；[Embodied S2定义与辨认标准](https://arxiv.org/html/2611.18359v1#S3.SS1)。

<!-- claim:claim.paper.05-agentic-loop.gaps -->
## 把四个问题放到一次导览中

**教学示例**　以“去展台并讲解”为例，收到请求不等于开始移动，导航动作结束不等于访客已经听完讲解，讲解播放结束也不等于访客准备去下一站。若访客希望继续停留，任务层需要理解这个新意图。这里是帮助区分证据层级的例子，不给当前系统添加新的运行判据。

<!-- claim:claim.paper.05-agentic-loop.verifier -->
## 系统内验证与外部验收要分开

**作者观点**　Harness中的Verifier参与运行循环，帮助S2判断下一步。评价系统时，论文另要求独立验收，不能直接接受模型自报成功或工具返回成功；评价检查器还不能被被测系统读取。二者都讨论判断，但所处位置、可用信息和用途不同。

依据：[模型与Harness五项职责](https://arxiv.org/html/2611.18359v1#S2.SS1.SSS0.Px1.p2.1)；[评价原则与Harness Card](https://arxiv.org/html/2611.18359v1#S4.SS2)。

<!-- claim:claim.paper.05-agentic-loop.what-flow-means -->
## 流程图中的线代表逻辑关系

**工程解释**　本章六个步骤是逻辑阶段，一个实现可以把多个阶段放在同一模块，也可能并发准备后续信息。图中的回边表示结果会改变下一次决定，不强制要求每执行一步都重新完整生成一次长计划。

依据：[功能职责划分](https://arxiv.org/html/2611.18359v1#S2.SS1.p1.1)；[继续 重规划 询问或报告](https://arxiv.org/html/2611.18359v1#S2.I1.i6.p1.1)；[不同时间尺度](https://arxiv.org/html/2611.18359v1#S2.SS2.SSS0.Px1.p1.1)。

## 关联内容

架构对象：`paper.loop.interpret`、`paper.loop.decide`、`paper.loop.invoke`、`paper.loop.execute`、`paper.loop.verify`、`paper.loop.continue`、`paper.s2.verifier`。

接口：`paper.interface.user-intent`、`paper.interface.invoke-capability`、`paper.interface.execution-feedback`、`paper.interface.verification-verdict`。

视图：`view.paper.agentic-loop`。
