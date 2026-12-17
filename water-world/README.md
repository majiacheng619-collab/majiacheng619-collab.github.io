# 狂疯水世界 · 最后的海港

我把原来的海上经营游戏改成了一款单人远洋生存冒险。主线包含 5 章、20 幕、6 名船员、3 种船型与 4 个结局。玩家可以随时脱离主线，在坐标生成的海域探索、运送货物、升级船只和建设港口。每日远征另起一份进度。

[进入游戏](https://majiacheng619-collab.github.io/water-world/)　[产品设计手记](https://majiacheng619-collab.github.io/water-world/brief.html)　[下载离线版](https://majiacheng619-collab.github.io/water-world/WaterWorld.zip)　[旧版猫爪群岛](https://majiacheng619-collab.github.io/water-world/legacy.html)

## 操作

- 拖动、点击海面或使用方向键和 WASD 掌舵。靠近漂流物会自动回收，靠近目标会停船。航行途中按 G 开关任务导航。
- 按 M 打开海图，拖动、缩放并选点。绿色灯塔连成中继网，消耗 1 份情报即可转移。港口可以补给、接取运输委托和扩建。
- 按空格发射声呐。在任务信标 450 米内启动声呐后，拖动频率条对齐声纹并保持一秒，或强制解码并承担被追击的风险。
- 甲板炮射程 305 米。按 Shift 加速躲开红圈，按 Q 静航并停止开火。燃油或船体归零会被拖回上次停靠的港口，失去 28% 合金和当前运输委托。
- 按 F 选择值班船员、改装或换船，按 J 查看任务日志，Esc 暂停。主线通关后可以继续航行，也可在日志里确认开启新航次。
- 每日远征使用 UTC 日期作为种子，航行时限 5 分钟。菜单和调频会暂停计时。成绩只用于本机对比。

## 存档边界

我用静态 GitHub Pages 托管，不要求邮箱或手机。访客进度以明文保存在本机。注册时会把当前访客进度转入加密档案。登录仅解锁当前浏览器已有的账号，账号名在不同设备间可以重复。退出账号后密钥不会持久化。

我使用浏览器 Web Crypto，通过带随机 16 字节盐的 PBKDF2-SHA-256（600,000 次迭代）派生不可导出的 AES-256-GCM 密钥。每次保存生成新的 12 字节 IV，并把格式标识和账号摘要绑定到认证数据。备份只包含加密信封。账号摘要可被猜测，建议使用化名与独立的强密码。加密保护静态存档，无法抵御运行时恶意脚本、已解锁设备上的访问或客户端作弊。

- 换设备前在账号菜单导出加密 JSON，在另一台设备选择「导入备份」，填写原账号和密码。修改密码后应重新导出，旧备份仍须用旧密码解锁。
- 没有后台、自动云同步、密码找回或全服排行榜。清除浏览器数据会删除本机账号。离开前建议使用「存档并返回标题」，避免同时打开多个标签页。海区按需生成，长期档案容量取决于浏览器的存储限额。
- 旧版的家园、伙伴和挑战存档继续由旧版入口读取，和新版独立。两代资源和任务规则不同。

## 本地运行与复核

我在仓库根目录运行以下命令。脚本使用 Node.js 24，无需安装游戏运行依赖。

```sh
python3 -m http.server 3000
node --test water-world/*.test.cjs
node water-world/routes.check.cjs
node water-world/package-game.cjs /tmp/WaterWorld.html
```

本地访问 http://localhost:3000/water-world/ 。离线版仅包含新版，解压后打开 WaterWorld.html。浏览器对本地文件存储与加密支持不一，推荐 HTTPS 或 localhost。网站发布使用 `python3 portfolio-source/prepare_release.py --preserve-game`。我在 `portfolio-source/water-world.audit.cjs` 验证新版入口、起吊分支、读档、海图、产品案例和旧版兼容性。

主要代码分布在 `logbook.js`（剧情与船员）、`abyss.js`（模拟）、`seascape.js`（海面与海图）、`vault.js`（本机加密）和 `expedition.js`（输入、音效与界面）。生成式插画用于本项目。字体采用 Noto Sans CJK SC 和 Noto Sans SC 字形子集，授权见 [OFL.txt](assets/OFL.txt)。
