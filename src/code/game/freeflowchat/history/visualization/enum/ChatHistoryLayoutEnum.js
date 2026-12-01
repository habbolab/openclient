var ChatHistoryLayoutEnum = class ChatHistoryLayoutEnum {
  static {
    __name(this, "ChatHistoryLayoutEnum");
  }
  static TEXT_FORMAT_TIMESTAMP = new FlashTextFormat("Ubuntu", 12, 4288716960, false, true);
  static TEXT_FORMAT = new FlashTextFormat("Ubuntu", 12, 4294901760);
  static ENTRY_VERTICAL_OVERLAP = 8;
  static ENTRY_DEFAULT_BOTTOM_PADDING = 100;
  static LEFT_MARGIN = 3;
  static TIMESTAMP_FIXED_WIDTH = 62;
  static ENTRY_TOP_PADDING = 3;
  static TRAY_HANDLE_INLET_LEFT = 0;
  static TRAY_TOOLBAR_BOTTOM_MARGIN = 50;
  static TRAY_HANDLE_OFFSET_FROM_BOTTOM = 215;
  static MAX_ENTRY_WIDTH =
    ChatHistoryLayoutEnum.TIMESTAMP_FIXED_WIDTH + ChatHistoryLayoutEnum.LEFT_MARGIN + ChatBubbleWidth.NORMAL;
};
