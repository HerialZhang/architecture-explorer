<!-- claim:claim.impl.h02-state -->
## 当前实现已有持久状态和知识模块

| 内容 | 已有所有者 | 写入/使用范围 | 阅读时注意 |
| --- | --- | --- | --- |
| 当前事实 | ContextStore接收机器人事实 | 身份、epoch、时间和所需section；规划/验证读取 | 旧知识不是实时位置 |
| 任务与批次 | MissionRepository、HarnessStore | runtime保存分派、控制、终态与责任 | HarnessStore复用任务SQLite，不是第二份世界真值 |
| 长期知识 | KnowledgeMemory | 按来源、作用域、版本存取 | 有知识不意味着本次执行成功 |
| 执行证据 | EvidenceStore / EvidenceArtifacts | 保存结果相关证据和制品引用 | 日志或截图不能任意替代完成谓词 |
| 改进版本 | HarnessVersions / PlanningSkillVersions等 | 记录候选、试验、采用关系 | 两条改进链分别管理资格 |

PlanningContext把这些资料按用途组织为本次模型输入。模型窗口只是一个视图，不能取代持久任务状态。源码中progressive.enrich在目标非空时选入全部已筛选skill rows；当Skill数量扩张时是否需要精细选择，要用相关性、成功率、上下文量与时延比较，当前不宣布这是缺陷。

## 恢复要先认识已经发生的事情

软件进程重启不使机器人回到上一步。已有分派意图、公开结果与当前事实需要对齐。重新定位、取消任务、恢复调度和重新执行任务各有语义；恢复成功不会把原任务失败记录覆盖为成功。

目前没有做本轮崩溃恢复实验，也没有确定要新建“记忆中心”。第一步讨论是同一事实谁负责写、哪些模块只读取，以及能否从request、mission、revision一路追到结果和持续责任。
