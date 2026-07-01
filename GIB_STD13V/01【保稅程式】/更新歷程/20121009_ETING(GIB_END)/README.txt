原: 月結時，如果遇到不明現象會直接跳開 (但資料已寫入 BND_PRTMST_FLOW ; BND_PERIOD 沒被CHANGE ON)

現: 月結時，多一個判斷 (在判斷BND_PERIOD 沒ON 起來，但 BND_PRTMST_FLOW 當期有資料，則提出警告訊息。且在BND_PERIOD CHANGE FLAG)要USER 自行刪除月結資料
