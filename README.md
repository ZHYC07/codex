# Forunner Coach 网站原型

这是一个面向业余马拉松/半马/5km 跑者的动态训练网站原型，已承接 `Week1-12_Training_Archive_zhouyx.pptx` 中的训练背景：

- 当前 PB：半马 `1:20:50`，近期高温 5km `18:18`
- 当前主线：训练能力强于比赛兑现能力
- 关键短板：5km 第 4-5km、半马 16-20km、热环境执行、配速纪律
- Week13 建议：`110-114km`，绝对上限 `116km`

## 如何打开

直接用浏览器打开：

`C:\Users\周宇琛\Desktop\Forunner\index.html`

或在项目目录运行本地预览服务器：

```powershell
node server.mjs
```

然后打开 `http://127.0.0.1:4173`。

## 产品边界

这个版本是可交互前端原型，支持：

- Garmin 活动文件上传入口：`.fit`、`.tcx`、`.gpx`、`.csv`、`.json`
- 每日身体数据上传入口：`.csv`、`.json`、`.xlsx`
- 手动录入静息心率、HRV、睡眠、身体负荷、局部反馈和气温
- 根据 readiness、热环境和疼痛反馈动态降级/升级今日建议
- 生成 AI 教练 prompt 预览

正式上线需要补后端：

1. Garmin 数据解析服务：FIT/TCX/GPX parser，标准化活动、分段、心率、功率、跑姿和训练效果。
2. 身体数据仓库：RHR、HRV、睡眠、Body Battery、压力、训练负荷、局部反馈、RPE、天气。
3. OpenAI API 服务：网站后端调用 OpenAI API，而不是调用 ChatGPT Plus 账号。
4. 训练规则引擎：先做硬红线判断，再把结构化上下文交给模型生成训练处方。
5. 隐私与权限：OpenAI key 放后端环境变量，不放浏览器；用户数据加密存储。

## ChatGPT Plus 说明

ChatGPT Plus 是网页端订阅，不能作为网站后端直接调用的 API 凭证。要让网站自动调用模型，需要单独使用 OpenAI API key。Plus 可以作为手动对话补充，但不适合作为自动化训练系统的稳定接口。
