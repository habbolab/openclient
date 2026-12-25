var ChatHistoryTextEntry = class ChatHistoryTextEntry {
  static {
    __name(this, "ChatHistoryTextEntry");
  }
  static TEXT_FORMAT = new FlashTextFormat("Ubuntu", 12, 4294967295);
  static TEXT_FORMAT_TIMESTAMP = new FlashTextFormat("Ubuntu", 12, 4288716960, false, true);
  _bitmap_;
  _overlap = new FlashRectangle(0, 0, 0, 0);
  constructor(chatEvent, unused, previousBitmap, userName, userColor) {
    let textField = new TextField();
    textField.defaultTextFormat = ChatHistoryTextEntry.TEXT_FORMAT;
    let isSpeak = chatEvent.chatType === RoomSessionChatEvent.CHAT_TYPE_SPEAK;
    let isShout = chatEvent.chatType === RoomSessionChatEvent.CHAT_TYPE_SHOUT;
    let isItalic = !isSpeak && !isShout;
    let htmlText = `<font color='#FFFFFF'>${isItalic ? "<i>" : ""}<font color='#${this.lightenNameColor(userColor).toString(16)}'><b>${userName}: </b><font color='#FFFFFF'>`;
    htmlText += `${isShout ? "<b>" : ""}${chatEvent.text}${isShout ? "</b>" : ""}`;
    htmlText += `${isItalic ? "</i>" : ""}</font>`;
    textField.htmlText = htmlText;
    textField.thickness = -15;
    textField.sharpness = 80;
    textField.antiAliasType = "advanced";
    textField.embedFonts = true;
    textField.gridFitType = "pixel";
    textField.cacheAsBitmap = true;
    let timestampField = new TextField();
    timestampField.defaultTextFormat = ChatHistoryTextEntry.TEXT_FORMAT_TIMESTAMP;
    timestampField.text = formatCurrentTimeStamp();
    timestampField.thickness = -15;
    timestampField.sharpness = 80;
    timestampField.antiAliasType = "advanced";
    timestampField.embedFonts = true;
    timestampField.gridFitType = "pixel";
    let bitmapHeight = textField.textHeight + 7;
    let textX = 20 + timestampField.textWidth + 5;
    this._bitmap_ = new BitmapData(textField.textWidth + 20 + textX, bitmapHeight, true, 0);
    if (previousBitmap != null) {
      let sourceX = Math.max(0, previousBitmap.width - 18);
      let sourceY = Math.max(0, previousBitmap.height - bitmapHeight);
      let flashRectangle = new FlashRectangle(
        sourceX,
        sourceY,
        previousBitmap.width - sourceX,
        previousBitmap.height - sourceY,
      );
      this._bitmap_.copyPixels(previousBitmap, flashRectangle, new FlashPoint(0, 0));
    }
    this._bitmap_.draw(timestampField, new FlashMatrix(1, 0, 0, 1, 18, 2));
    this._bitmap_.draw(textField, new FlashMatrix(1, 0, 0, 1, textX, 2));
  }
  get overlap() {
    return this._overlap;
  }
  get bitmap() {
    return this._bitmap_;
  }
  get userIndex() {
    return -1;
  }
  get webId() {
    return -1;
  }
  get roomId() {
    return -1;
  }
  get canIgnore() {
    return false;
  }
  get userName() {
    return "";
  }
  lightenNameColor(color) {
    let red = (color & 16711680) >> 16;
    let green = (color & 65280) >> 8;
    let blue = color & 255;
    red = (red / 2 + 128) & 255;
    green = (green / 2 + 128) & 255;
    blue = (blue / 2 + 128) & 255;
    return (red << 16) | (green << 8) | blue;
  }
};
