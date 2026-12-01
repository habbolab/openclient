var ChatHistoryTextEntry = class ChatHistoryTextEntry {
  static {
    __name(this, "ChatHistoryTextEntry");
  }
  static TEXT_FORMAT = new FlashTextFormat("Ubuntu", 12, 4294967295);
  static TEXT_FORMAT_TIMESTAMP = new FlashTextFormat("Ubuntu", 12, 4288716960, false, true);
  _bitmap_;
  _overlap = new FlashRectangle(0, 0, 0, 0);
  constructor(e, t, r, a, s) {
    let o = new TextField();
    o.defaultTextFormat = ChatHistoryTextEntry.TEXT_FORMAT;
    let d = e.chatType === RoomSessionChatEvent.CHAT_TYPE_SPEAK;
    let c = e.chatType === RoomSessionChatEvent.CHAT_TYPE_SHOUT;
    let f = !d && !c;
    let l = `<font color='#FFFFFF'>${f ? "<i>" : ""}<font color='#${this.lightenNameColor(s).toString(16)}'><b>${a}: </b><font color='#FFFFFF'>`;
    l += `${c ? "<b>" : ""}${e.text}${c ? "</b>" : ""}`;
    l += `${f ? "</i>" : ""}</font>`;
    o.htmlText = l;
    o.thickness = -15;
    o.sharpness = 80;
    o.antiAliasType = "advanced";
    o.embedFonts = true;
    o.gridFitType = "pixel";
    o.cacheAsBitmap = true;
    let b = new TextField();
    b.defaultTextFormat = ChatHistoryTextEntry.TEXT_FORMAT_TIMESTAMP;
    b.text = formatCurrentTimeStamp();
    b.thickness = -15;
    b.sharpness = 80;
    b.antiAliasType = "advanced";
    b.embedFonts = true;
    b.gridFitType = "pixel";
    let _ = o.textHeight + 7;
    let u = 20 + b.textWidth + 5;
    this._bitmap_ = new BitmapData(o.textWidth + 20 + u, _, true, 0);
    if (r != null) {
      let m = Math.max(0, r.width - 18);
      let v = Math.max(0, r.height - _);
      let w = new FlashRectangle(m, v, r.width - m, r.height - v);
      this._bitmap_.copyPixels(r, w, new FlashPoint(0, 0));
    }
    this._bitmap_.draw(b, new FlashMatrix(1, 0, 0, 1, 18, 2));
    this._bitmap_.draw(o, new FlashMatrix(1, 0, 0, 1, u, 2));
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
