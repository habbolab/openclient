var ChatHistoryRoomChangeEntry = class ChatHistoryRoomChangeEntry {
  static {
    __name(this, "ChatHistoryRoomChangeEntry");
  }
  static TOP_MARGIN_HEIGHT = 4;
  _bitmap_;
  _overlap = new FlashRectangle(0, 0, 0, 0);
  constructor(e, t) {
    let r = new TextField();
    r.defaultTextFormat = ChatHistoryLayoutEnum.TEXT_FORMAT;
    r.htmlText = e?.roomName ?? "null";
    r.width = r.textWidth + 5;
    r.height = r.textHeight + 5;
    r.thickness = -15;
    r.sharpness = 80;
    r.antiAliasType = "advanced";
    r.embedFonts = true;
    r.gridFitType = "pixel";
    let a = new TextField();
    a.defaultTextFormat = ChatHistoryLayoutEnum.TEXT_FORMAT_TIMESTAMP;
    a.text = formatCurrentTimeStamp();
    a.width = a.textWidth + 5;
    a.height = a.textHeight + 5;
    a.thickness = -15;
    a.sharpness = 80;
    a.antiAliasType = "advanced";
    a.embedFonts = true;
    a.gridFitType = "pixel";
    this._bitmap_ = new BitmapData(
      ChatHistoryLayoutEnum.MAX_ENTRY_WIDTH,
      r.textHeight + 5 + ChatHistoryLayoutEnum.ENTRY_VERTICAL_OVERLAP + ChatHistoryRoomChangeEntry.TOP_MARGIN_HEIGHT,
      true,
      0,
    );
    try {
      let s = t.getRoomChangeBitmap();
      if (s != null) {
        this._bitmap_.copyPixels(
          s,
          s.rect,
          new FlashPoint(ChatHistoryLayoutEnum.TIMESTAMP_FIXED_WIDTH, 1 + ChatHistoryRoomChangeEntry.TOP_MARGIN_HEIGHT),
        );
      }
      this._bitmap_.draw(a, new FlashMatrix(1, 0, 0, 1, 0, ChatHistoryRoomChangeEntry.TOP_MARGIN_HEIGHT));
      this._bitmap_.draw(
        r,
        new FlashMatrix(
          1,
          0,
          0,
          1,
          ChatHistoryLayoutEnum.TIMESTAMP_FIXED_WIDTH + 20,
          ChatHistoryRoomChangeEntry.TOP_MARGIN_HEIGHT,
        ),
      );
    } catch (s) {
      throw (this._bitmap_.dispose(), s);
    } finally {
      r.dispose();
      a.dispose();
    }
  }
  get bitmap() {
    return this._bitmap_;
  }
  get overlap() {
    return this._overlap;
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
};
