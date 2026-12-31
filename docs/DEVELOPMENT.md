# 我的网站与游戏

[个人介绍](../README.md)　[狂疯水世界](../water-world/README.md)　[试航与回归](../water-world/PLAYTEST.md)

## 本地运行

我使用 Python 3.12 和 Node.js 24。源码包含游戏资源和课程动画，构建时会核对 V11 运行文件和简历。

```sh
python3 -m pip install Pillow numpy opencc-python-reimplemented
python3 portfolio-source/prepare_release.py --preserve-game
python3 portfolio-source/audit_repository.py
python3 -m http.server --bind 127.0.0.1 --directory _site 8090
```

我在浏览器中打开 [本地网站](http://127.0.0.1:8090/)。

## 重制镜头

平时改文案或更新简历，直接运行上面的构建命令即可。网站已经包含两段静音短片和静态封面。只有调整灯光、材质或运镜时，我才用 Blender 4.3 和 FFmpeg 重新渲染。以下命令在项目根目录执行，帧序列写在项目目录之外。

```sh
frames=$(mktemp -d)
blender -b -t 2 -P portfolio-source/artwork/microphone.py -- "$frames/live"
blender -b -t 2 -P portfolio-source/artwork/microphone.py -- "$frames/still" --width 1800 --samples 28 --first 125
blender -b -t 2 -P portfolio-source/artwork/beacon.py -- "$frames/beacon"
sh portfolio-source/artwork/encode-film.sh microphone "$frames/live" "$frames/still/mic-0125.png"
sh portfolio-source/artwork/encode-film.sh beacon "$frames/beacon"
python3 portfolio-source/prepare_release.py --preserve-game
```

默认每秒 30 帧。首页麦克风镜头共 126 帧，船灯镜头共 90 帧。编码器会核对帧数、尺寸和文件大小。

## 个人介绍

我把四种语言的自述放在同一份数据里。改完 `portfolio-source/introductions.py` 后，我运行 `python3 portfolio-source/introductions.py` 更新仓库的四个介绍页，再用上面的构建命令同步网站。

## 玻璃标志

我用网站图标的轮廓建模，分别计算折射、反射和阴影。普通构建直接使用现成的浅色和深色横幅。需要改变材质时，我在仓库根目录用 C++20 和 ImageMagick 重新渲染。

```sh
work=$(mktemp -d)
g++ -std=c++20 -Ofast -march=native -fopenmp portfolio-source/artwork/identity.cpp -o "$work/mark"
for theme in light dark
do
    "$work/mark" "$theme" 2560 | convert ppm:- -quality 95 -define webp:method=6 "portfolio-source/assets-overrides/story-mark-$theme.webp"
done
```
