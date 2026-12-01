var ChatHistoryEntryBitmapBubble = class {
  static {
    __name(this, "ChatHistoryEntryBitmapBubble");
  }
  _bitmap_;
  _overlap;
  _userIndex;
  _webId;
  _roomId;
  _canIgnore;
  _userName;
  constructor(e, t, r, a, s, o = null) {
    this._overlap = o ?? new FlashRectangle();
    this._userIndex = e.userId;
    this._webId = r;
    this._roomId = e.roomId;
    let d = new TextField();
    d.defaultTextFormat = ChatHistoryLayoutEnum.TEXT_FORMAT_TIMESTAMP;
    d.text = formatCurrentTimeStamp();
    d.thickness = -15;
    d.sharpness = 80;
    d.antiAliasType = "advanced";
    d.embedFonts = true;
    d.gridFitType = "pixel";
    let c = s.height;
    let f = ChatHistoryLayoutEnum.TIMESTAMP_FIXED_WIDTH;
    let l = Math.max(
      ChatHistoryLayoutEnum.ENTRY_TOP_PADDING,
      ChatHistoryLayoutEnum.ENTRY_TOP_PADDING + this._overlap.top,
    );
    this._bitmap_ = new BitmapData(f + s.width, c, true, 0);
    try {
      this._bitmap_.draw(d, new FlashMatrix(1, 0, 0, 1, 0, l));
      this._bitmap_.copyPixels(s, s.rect, new FlashPoint(f, 0));
    } catch (b) {
      throw (this._bitmap_.dispose(), b);
    } finally {
      d.dispose();
    }
    this._canIgnore = t;
    this._userName = a;
  }
  get bitmap() {
    return this._bitmap_;
  }
  get overlap() {
    return this._overlap;
  }
  get userIndex() {
    return this._userIndex;
  }
  get webId() {
    return this._webId;
  }
  get roomId() {
    return this._roomId;
  }
  get canIgnore() {
    return this._canIgnore;
  }
  get userName() {
    return this._userName;
  }
};
