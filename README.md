# Wave Atlas · 环球视听

中文全球直播目录。拖动地球或从列表选择地区，切换电视、广播和实景。收藏保存在浏览器本地。

## 本地运行

在仓库根目录运行 `python -m http.server 8080 --directory dist`，访问 http://localhost:8080 。

## Render

选择 Static Site，分支为 main，发布目录为 dist。构建检查见 render.yaml。

## 内容来源

电视和广播分别来自 [IPTV-org](https://iptv-org.github.io/) 和 [Radio Browser](https://www.radio-browser.info/)。地图使用 Natural Earth 数据。第三方库许可见 dist/licenses.txt。目录为静态快照，播放由浏览器直接请求第三方服务。部分来源可能离线或受地区及跨域限制。
