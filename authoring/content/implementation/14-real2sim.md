# Real2Sim：从输入媒体到场景产物，哪里尚未连到任务

本章先解释职责，再沿接口看输入、返回与状态。所有过程均为固定源码讲解，不触发运行。

<!-- claim:claim.impl.r03.14-real2sim-1 -->
## 先分清两条入口

**源码观察 · 固定 main f08a69fee829**

用户上传照片或视频，经POST /jobs启动五阶段媒体任务；另有run_full_pipeline六阶段参考场景校准。两者不是一条必经串行链。媒体任务包含抽帧/读取、VLM、几何、MuJoCo落稳与报告；参考程序还使用配置SIM渲染和脚本episode观察。

依据截图：[video_or_photo_to_sim.py · run_media_to_sim_job](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/apps/agentic_real2sim/video_or_photo_to_sim.py#L359-L889)。

<!-- claim:claim.impl.r03.14-real2sim-2 -->
## 场景是怎样得到的

**源码观察 · 固定 main f08a69fee829**

有标记桁架可用标记/PnP及多视角；普通物体路径使用VLM框和shape_archetype模板构建凸包，不能称为任意物体精确重建。未得到VLM解析时还存在预设物体路径。world_report保留对象、媒体、vlm_trace和physics_settled_ok；这些字段的作用各不相同。

依据截图：[video_or_photo_to_sim.py · run_media_to_sim_job](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/apps/agentic_real2sim/video_or_photo_to_sim.py#L359-L889)。

<!-- claim:claim.impl.r03.14-real2sim-3 -->
## 成功状态还要带输入来源

**源码观察 · 固定 main f08a69fee829**

后台可在P8容器、本机依赖环境实际执行，也可复用seed结果并标succeeded。GET health/jobs/runs的部分路径还会初始化seed档案。新媒体是否真正被消费，需要结合实际分支和产物身份判断，不能只读绿色完成状态。没有公开cancel job路由，关浏览器不表示后台已退出。

依据截图：[service.py · launch_media_to_sim_job_async](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/apps/agentic_real2sim/service.py#L403-L535)。

<!-- claim:claim.impl.r03.14-real2sim-4 -->
## 模型网关和直接worker不同

**源码观察 · 固定 main f08a69fee829**

本模块的VLM直连worker /v1/chat/completions，返回called_live/http_status/model_identity等trace；不是自动走共享ModelGateway RequestContext。called_live=false及离线先验来源需明确显示。zed2i报告标签也不构成实机相机HAL输入证明。

依据截图：[vlm_client.py · (file)](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/apps/agentic_real2sim/vlm_client.py#L1-L225)。

<!-- claim:claim.impl.r03.14-real2sim-5 -->
## 快照和预演怎样衔接

**源码观察 · 固定 main f08a69fee829**

SceneGraph采用SI及明确坐标约定；AlignedSnapshot导出模型和time/qpos/qvel/ctrl/named_qpos。当前并行预演另构B1上方初态与扰动，没有读取已导出的aligned_snapshot.json。并行报告不是自动下发原导航/操作provider。

依据截图：[snapshot_exporter.py · export_aligned_snapshot](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/apps/agentic_real2sim/snapshot_exporter.py#L31-L72)；[contracts.py · SceneGraphSpec](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/apps/agentic_real2sim/contracts.py#L109-L120)。

<!-- claim:claim.impl.r03.14-real2sim-6 -->
## 尚未接通的边不能画成闭环

**源码观察 · 固定 main f08a69fee829**

本轮追踪未找到场景产物自动更新生产RobotApp provider的调用。网站把它作为独立场景生成、校准和预演旁路，并注明当前未做重建、辨识、推理或物理复验。实验室导览教学也不依赖本页面实际运行这些程序。

依据截图：[snapshot_exporter.py · run_parallel_foresight_precheck](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/apps/agentic_real2sim/snapshot_exporter.py#L75-L287)；[contracts.py · SceneGraphSpec](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/apps/agentic_real2sim/contracts.py#L109-L120)。

## 接口阅读顺序

- [GET /api/real2sim/health](interfaces.md#impl-real2sim-http-health) · `impl.real2sim.http.health`
- [GET /api/real2sim/preset_preview/{preset_id}](interfaces.md#impl-real2sim-http-preset-preview) · `impl.real2sim.http.preset-preview`
- [GET /api/real2sim/sample_video.mp4](interfaces.md#impl-real2sim-http-sample-video) · `impl.real2sim.http.sample-video`
- [GET /api/real2sim/jobs](interfaces.md#impl-real2sim-http-jobs) · `impl.real2sim.http.jobs`
- [GET /api/real2sim/jobs/{job_id}](interfaces.md#impl-real2sim-http-job) · `impl.real2sim.http.job`
- [POST /api/real2sim/upload_media](interfaces.md#impl-real2sim-http-upload) · `impl.real2sim.http.upload`
- [POST /api/real2sim/jobs](interfaces.md#impl-real2sim-http-create-job) · `impl.real2sim.http.create-job`
- [GET /api/real2sim/runs](interfaces.md#impl-real2sim-http-runs) · `impl.real2sim.http.runs`
- [GET /api/real2sim/bundle](interfaces.md#impl-real2sim-http-bundle) · `impl.real2sim.http.bundle`
- [GET /api/real2sim/root_media/{rel_path:path}](interfaces.md#impl-real2sim-http-root-media) · `impl.real2sim.http.root-media`
- [GET /api/real2sim/media/{run_id}/{sub_path:path}](interfaces.md#impl-real2sim-http-media) · `impl.real2sim.http.media`
- [POST /api/real2sim/photo_to_3d](interfaces.md#impl-real2sim-http-photo-world) · `impl.real2sim.http.photo-world`
- [POST /api/real2sim/tower_foresight](interfaces.md#impl-real2sim-http-tower) · `impl.real2sim.http.tower`
- [用户媒体到场景产物](interfaces.md#impl-real2sim-media-build) · `impl.real2sim.media-build`
- [媒体任务后台执行分支](interfaces.md#impl-real2sim-launch) · `impl.real2sim.launch`
- [六阶段场景编译与校准](interfaces.md#impl-real2sim-pipeline-run) · `impl.real2sim.pipeline-run`
- [场景图数据合同](interfaces.md#impl-real2sim-scene-contract) · `impl.real2sim.scene-contract`
- [Real2Sim直连VLM worker](interfaces.md#impl-real2sim-vlm-call) · `impl.real2sim.vlm-call`
- [物理参数闭环迭代](interfaces.md#impl-real2sim-calibrate) · `impl.real2sim.calibrate`
- [对齐快照导出](interfaces.md#impl-real2sim-snapshot) · `impl.real2sim.snapshot`
- [并行分支预演](interfaces.md#impl-real2sim-foresight) · `impl.real2sim.foresight`

本章只说明源码及配置调用路径。实际装配、模型效果、当前物理执行及独立泛化未在本轮验证。
