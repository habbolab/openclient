var ChatHistoryTextEntry = class ChatHistoryTextEntry {
  static {
    __name(this, "ChatHistoryTextEntry");
  }
  static TEXT_FORMAT = new FlashTextFormat("Ubuntu", 12, 4294967295);
  static TEXT_FORMAT_TIMESTAMP = new FlashTextFormat("Ubuntu", 12, 4288716960, false, true);
  _bitmap_;
  _overlap = new FlashRectangle(0, 0, 0, 0);
  constructor(e, t, r, a, s) {
    let textField = new TextField();
    textField.defaultTextFormat = ChatHistoryTextEntry.TEXT_FORMAT;
    let d = e.chatType === RoomSessionChatEvent.CHAT_TYPE_SPEAK;
    let c = e.chatType === RoomSessionChatEvent.CHAT_TYPE_SHOUT;
    let f = !d && !c;
    let l = `<font color='#FFFFFF'>${f ? "<i>" : ""}<font color='#${this.lightenNameColor(s).toString(16)}'><b>${a}: </b><font color='#FFFFFF'>`;
    l += `${c ? "<b>" : ""}${e.text}${c ? "</b>" : ""}`;
    l += `${f ? "</i>" : ""}</font>`;
    textField.htmlText = l;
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
    let _ = textField.textHeight + 7;
    let u = 20 + textField2.textWidth + 5;
    this._bitmap_ = new BitmapData(textField.textWidth + 20 + u, _, true, 0);
    if (r != null) {
      let m = Math.max(0, r.width - 18);
      let v = Math.max(0, r.height - _);
      let flashRectangle = new FlashRectangle(m, v, r.width - m, r.height - v);
      this._bitmap_.copyPixels(r, flashRectangle, new FlashPoint(0, 0));
    }
    this._bitmap_.draw(textField2, new FlashMatrix(1, 0, 0, 1, 18, 2));
    this._bitmap_.draw(textField, new FlashMatrix(1, 0, 0, 1, u, 2));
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
  lightenNameColor(e) {
    let t = (e & 16711680) >> 16;
    let r = (e & 65280) >> 8;
    let a = e & 255;
    t = (t / 2 + 128) & 255;
    r = (r / 2 + 128) & 255;
    a = (a / 2 + 128) & 255;
    return (t << 16) | (r << 8) | a;
  }
};
