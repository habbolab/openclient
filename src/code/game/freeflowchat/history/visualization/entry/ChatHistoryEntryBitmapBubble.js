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
  constructor(chatItem, canIgnore, webId, userName, bitmapData, overlap = null) {
    this._overlap = overlap ?? new FlashRectangle();
    this._userIndex = chatItem.userId;
    this._webId = webId;
    this._roomId = chatItem.roomId;
    let textField = new TextField();
    textField.defaultTextFormat = ChatHistoryLayoutEnum.TEXT_FORMAT_TIMESTAMP;
    textField.text = formatCurrentTimeStamp();
    textField.thickness = -15;
    textField.sharpness = 80;
    textField.antiAliasType = "advanced";
    textField.embedFonts = true;
    textField.gridFitType = "pixel";
    let height = bitmapData.height;
    let TIMESTAMP_FIXED_WIDTH = ChatHistoryLayoutEnum.TIMESTAMP_FIXED_WIDTH;
    let timestampY = Math.max(
      ChatHistoryLayoutEnum.ENTRY_TOP_PADDING,
      ChatHistoryLayoutEnum.ENTRY_TOP_PADDING + this._overlap.top,
    );
    this._bitmap_ = new BitmapData(TIMESTAMP_FIXED_WIDTH + bitmapData.width, height, true, 0);
    try {
      this._bitmap_.draw(textField, new FlashMatrix(1, 0, 0, 1, 0, timestampY));
      this._bitmap_.copyPixels(bitmapData, bitmapData.rect, new FlashPoint(TIMESTAMP_FIXED_WIDTH, 0));
    } catch (error) {
      throw (this._bitmap_.dispose(), error);
    } finally {
      textField.dispose();
    }
    this._canIgnore = canIgnore;
    this._userName = userName;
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
