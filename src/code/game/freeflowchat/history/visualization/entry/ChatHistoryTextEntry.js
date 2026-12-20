var ChatHistoryTextEntry = class ChatHistoryTextEntry {
  static {
    __name(this, "ChatHistoryTextEntry");
  }
  static TEXT_FORMAT = new FlashTextFormat("Ubuntu", 12, 4294967295);
  static TEXT_FORMAT_TIMESTAMP = new FlashTextFormat("Ubuntu", 12, 4288716960, false, true);
  _bitmap_;
  _overlap = new FlashRectangle(0, 0, 0, 0);
  constructor(chatEvent, t, r, userName, userColor) {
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
    let textField2 = new TextField();
    textField2.defaultTextFormat = ChatHistoryTextEntry.TEXT_FORMAT_TIMESTAMP;
    textField2.text = formatCurrentTimeStamp();
    textField2.thickness = -15;
    textField2.sharpness = 80;
    textField2.antiAliasType = "advanced";
    textField2.embedFonts = true;
    textField2.gridFitType = "pixel";
    let bitmapHeight = textField.textHeight + 7;
    let textX = 20 + textField2.textWidth + 5;
    this._bitmap_ = new BitmapData(textField.textWidth + 20 + textX, bitmapHeight, true, 0);
    if (r != null) {
      let sourceX = Math.max(0, r.width - 18);
      let sourceY = Math.max(0, r.height - bitmapHeight);
      let flashRectangle = new FlashRectangle(sourceX, sourceY, r.width - sourceX, r.height - sourceY);
      this._bitmap_.copyPixels(r, flashRectangle, new FlashPoint(0, 0));
    }
    this._bitmap_.draw(textField2, new FlashMatrix(1, 0, 0, 1, 18, 2));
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
