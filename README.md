# 轨道都市 · 东莞

[打开游戏](https://shooter9191.github.io/dongguan-metro/)

在东莞地图上规划线路、设置车站出入口、调整班次和票价。手机和电脑都可以玩，无需注册。

## 第一次开通线路

1. 选「新建城市挑战」，点击「新建线路」。依次点地图上的 A、B、C，再开通线路。
2. 让游戏时间继续，等通勤客运送完成后领取奖励。若未达标，点任务面板中的专项要求，检查车站设施和行程耗时。
3. 点右上角的「经营」或「城市消息」，处理乘客来信。遇到集中换班时，比较每分钟新增客流和线路运力，再决定是否加开班车。
4. 在「收支」查看票款、补贴和运营开销。午夜结算时，城市口碑会影响建设拨款。

城市挑战共八章。想自己选址，可进入自由沙盒，在设置中选择空白开局或无限资金。

手机单指拖动地图，双指缩放。电脑可用滚轮缩放、空格暂停。两种模式分别自动保存在当前浏览器中。清除网站数据会丢失进度，跨设备和桌面客户端之间不会自动同步。

## 本地运行

仓库根目录为静态网站，无需构建。可用 Python 3 启动本机预览服务。

```sh
python -m http.server 8000 --bind 127.0.0.1
```

用支持 DecompressionStream 的现代浏览器打开 [本机预览](http://127.0.0.1:8000/)。直接双击 index.html 可能无法读取压缩地图。

## 数据来源

地图由 [OpenFreeMap](https://openfreemap.org/) 提供，使用 [© OpenMapTiles](https://openmaptiles.org/) 和 [© OpenStreetMap contributors](https://www.openstreetmap.org/copyright) 数据。仓库中 geo.gz 与 fine.gz 为游戏使用的地图数据，按 [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/) 提供。

人口、客流、票价、成本、事件和建设任务均为游戏模拟，不代表实际运营数据或政府规划。
