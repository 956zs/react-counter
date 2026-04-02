# react-counter

`react-counter` 是一個使用 `discord.js` 建立的輕量 Discord Bot，用於透過訊息右鍵選單匯出指定訊息的 reaction 使用者清單。

## 功能說明

- 使用 Message Context Menu Command (`ApplicationCommandType.Message`)
- 支援讀取指定訊息的 reaction 使用者
- 支援 reaction 使用者超過 100 人時的分頁抓取
- 以 ephemeral 互動回覆附加 `.txt` 檔案
- `.txt` 檔內容依 reaction 分段輸出，列出總反應者數與使用者名稱

## 執行需求

- Node.js
- Discord Bot Token
- Discord Application Client ID

## 環境變數

請建立 `.env` 檔並設定下列欄位：

```env
DISCORD_TOKEN=
DISCORD_CLIENT_ID=
DISCORD_GUILD_ID=
DISCORD_COMMAND_NAME=統計反應
```

欄位說明：

- `DISCORD_TOKEN`：Bot Token
- `DISCORD_CLIENT_ID`：Discord Application Client ID
- `DISCORD_GUILD_ID`：選填。設定後會以 guild command 方式註冊，適合開發與測試
- `DISCORD_COMMAND_NAME`：選填。自訂右鍵選單指令名稱

## 安裝

```bash
npm install
```

## 註冊指令

首次使用或變更指令定義後，請執行：

```bash
npm run register
```

若已設定 `DISCORD_GUILD_ID`，指令會註冊至指定伺服器。若未設定，則會註冊為全域指令。

## 啟動

```bash
npm start
```

## 權限需求

Bot 至少需要以下權限：

- `View Channels`
- `Read Message History`

## 使用方式

在 Discord 中對目標訊息開啟右鍵選單：

`Apps` -> `統計反應`

Bot 會回覆一個 `.txt` 檔案。

## 輸出格式

輸出的 `.txt` 檔案內容格式如下：

```txt
[Airi_Aha]
總反應者數：1
xxxxxxxxxx <@123456789012345678>
```

每個 reaction 區塊包含：

- reaction 名稱
- 總反應者數
- 使用者名稱與 `<@UserID>`

## 補充說明

- 若僅修改回覆內容或資料整理邏輯，重新啟動 Bot 即可，不需要重新註冊指令
- 若修改指令名稱、類型或註冊範圍，需重新執行 `npm run register`
