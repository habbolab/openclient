var ChatHistoryRoomChangeEntry = class ChatHistoryRoomChangeEntry {
  static {
    __name(this, "ChatHistoryRoomChangeEntry");
  }
  static TOP_MARGIN_HEIGHT = 4;
  _bitmap_;
  _overlap = new FlashRectangle(0, 0, 0, 0);
  constructor(guestRoomData, freeFlowChat) {
    let textField = new TextField();
    textField.defaultTextFormat = ChatHistoryLayoutEnum.TEXT_FORMAT;
    textField.htmlText = guestRoomData?.roomName ?? "null";
    textField.width = textField.textWidth + 5;
    textField.height = textField.textHeight + 5;
    textField.thickness = -15;
    textField.sharpness = 80;
    textField.antiAliasType = "advanced";
    textField.embedFonts = true;
    textField.gridFitType = "pixel";
    let textField2 = new TextField();
    textField2.defaultTextFormat = ChatHistoryLayoutEnum.TEXT_FORMAT_TIMESTAMP;
    textField2.text = formatCurrentTimeStamp();
    textField2.width = textField2.textWidth + 5;
    textField2.height = textField2.textHeight + 5;
    textField2.thickness = -15;
    textField2.sharpness = 80;
    textField2.antiAliasType = "advanced";
    textField2.embedFonts = true;
    textField2.gridFitType = "pixel";
    this._bitmap_ = new BitmapData(
      ChatHistoryLayoutEnum.MAX_ENTRY_WIDTH,
      textField.textHeight +
        5 +
        ChatHistoryLayoutEnum.ENTRY_VERTICAL_OVERLAP +
        ChatHistoryRoomChangeEntry.TOP_MARGIN_HEIGHT,
      true,
      0,
    );
    try {
      let roomChangeBitmap = freeFlowChat.getRoomChangeBitmap();
      if (roomChangeBitmap != null) {
        this._bitmap_.copyPixels(
          roomChangeBitmap,
          roomChangeBitmap.rect,
          new FlashPoint(ChatHistoryLayoutEnum.TIMESTAMP_FIXED_WIDTH, 1 + ChatHistoryRoomChangeEntry.TOP_MARGIN_HEIGHT),
        );
      }
      this._bitmap_.draw(textField2, new FlashMatrix(1, 0, 0, 1, 0, ChatHistoryRoomChangeEntry.TOP_MARGIN_HEIGHT));
      this._bitmap_.draw(
        textField,
        new FlashMatrix(
          1,
          0,
          0,
          1,
          ChatHistoryLayoutEnum.TIMESTAMP_FIXED_WIDTH + 20,
          ChatHistoryRoomChangeEntry.TOP_MARGIN_HEIGHT,
        ),
      );
    } catch (error) {
      throw (this._bitmap_.dispose(), error);
    } finally {
      textField.dispose();
      textField2.dispose();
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
