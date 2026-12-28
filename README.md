# 車漆範圍模型

找出實車照片上哪裡是車漆，讓愛車庫能照所選的顏色換色。自動更新流程（`scripts/paint.py`）會用到；使用 App 不需要下載。

- 結構：U-Net（ResNet34），輸入 512 像素以上的車輛照片，輸出背景、車漆、其他三類。
- 訓練資料：Humans in the Loop「Car Parts and Car Damages」，CC0 公眾領域。
- 重新訓練：`train.py`。
