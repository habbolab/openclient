var RoomChatSettings = class RoomChatSettings {
  static {
    __name(this, "RoomChatSettings");
  }
  static CHAT_BUBBLE_WIDTH_NO_OVERRIDE = -1;
  static CHAT_BUBBLE_WIDTH_NORMAL = 1;
  static CHAT_BUBBLE_WIDTH_THIN = 2;
  static CHAT_BUBBLE_WIDTH_WIDE = 0;
  static CHAT_MODE_FREE_FLOW = 0;
  static CHAT_MODE_LINE_BY_LINE = 1;
  static CHAT_SCROLL_SPEED_FAST = 0;
  static CHAT_SCROLL_SPEED_NORMAL = 1;
  static CHAT_SCROLL_SPEED_SLOW = 2;
  static FLOOD_FILTER_LOOSE = 2;
  static FLOOD_FILTER_NORMAL = 1;
  static FLOOD_FILTER_STRICT = 0;
  _mode;
  _bubbleWidth;
  _scrollSpeed;
  _floodSensitivity;
  constructor(
    mode = RoomChatSettings.CHAT_MODE_FREE_FLOW,
    bubbleWidth = RoomChatSettings.CHAT_BUBBLE_WIDTH_NORMAL,
    scrollSpeed = RoomChatSettings.CHAT_SCROLL_SPEED_NORMAL,
    floodSensitivity = RoomChatSettings.FLOOD_FILTER_NORMAL,
  ) {
    this._mode = mode;
    this._bubbleWidth = bubbleWidth;
    this._scrollSpeed = scrollSpeed;
    this._floodSensitivity = floodSensitivity;
  }
  static fromFloodSensitivity(floodSensitivity) {
    return new RoomChatSettings(
      RoomChatSettings.CHAT_MODE_FREE_FLOW,
      RoomChatSettings.CHAT_BUBBLE_WIDTH_NORMAL,
      RoomChatSettings.CHAT_SCROLL_SPEED_NORMAL,
      floodSensitivity,
    );
  }
  get mode() {
    return this._mode;
  }
  get bubbleWidth() {
    return this._bubbleWidth;
  }
  get scrollSpeed() {
    return this._scrollSpeed;
  }
  get fullHearRange() {
    return 0;
  }
  get floodSensitivity() {
    return this._floodSensitivity;
  }
};
