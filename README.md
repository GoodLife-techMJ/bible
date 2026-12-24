# 聖經六十六卷：目錄

聖經像素體驗遊戲的總目錄。先打開舊約或新約的櫃門，再從書櫃上挑一卷。點亮的可以走進去，書卷越厚章數越多；書籤的長短是你走過的進度。

**打開目錄：https://goodlife-techmj.github.io/bible/**

![目錄](cover.jpg)

## 新的一卷做好以後

1. 把遊戲接上「上一卷、下一卷、目錄」：`python3 tools/link_volumes.py 遊戲資料夾 卷名代號`（以民數記、申命記這一代的程式為準；新的一卷也可以直接複製前一卷，把 `js/book.js` 的 `id` 改成自己的）。
2. 遊戲上線後，在這裡的 `books.js` 找到那一卷，加上 `open: true` 和 `saveKey`（和遊戲 `js/book.js` 的 `saveKey` 一樣）。
3. 推上 `main`。目錄會點亮那一卷，前後兩卷的入口也會自己接上，不用回頭改其他遊戲。

`id` 就是 GitHub 倉庫的名字，也是網址的最後一段；倉庫名字不同時，改 `books.js` 的 `id`。封面直接讀各卷網站上的 `cover.jpg`，不用另外放。

## 檔案

- `books.js`：六十六卷的次序、章數、哪幾卷已經開放。目錄和每一卷遊戲都讀這一份。
- `index.html`、`catalogue.css`、`catalogue.js`：目錄頁。網址加 `#old`、`#new` 直接打開舊約或新約，加 `#genesis` 這類直接選好那一卷。
- `pixels.js`：櫃門、書卷和木板的像素圖，都是程式畫的。
- `shared/volumes.js`、`shared/volumes.woff2`：放進每一卷遊戲的入口程式和書名字型。
- `tools/link_volumes.py`：把入口裝進一卷遊戲。

字型是 [Cubic 11](https://github.com/ACh-K/Cubic-11)（SIL Open Font License，見 `licenses/`）。
