var SetChatPreferencesMessageComposer = class {
  static {
    __name(this, "SetChatPreferencesMessageComposer");
  }
  _array = [];
  constructor(chatMode, bubbleWidth, scrollSpeed) {
    this._array.push(false);
    if (typeof chatMode == "boolean") {
      this._array.push(chatMode ? RoomChatSettings.CHAT_MODE_LINE_BY_LINE : RoomChatSettings.CHAT_MODE_FREE_FLOW);
      this._array.push(RoomChatSettings.CHAT_BUBBLE_WIDTH_NORMAL);
      this._array.push(RoomChatSettings.CHAT_SCROLL_SPEED_NORMAL);
      return;
    }
    this._array.push(chatMode);
    this._array.push(bubbleWidth ?? RoomChatSettings.CHAT_BUBBLE_WIDTH_NORMAL);
    this._array.push(scrollSpeed ?? RoomChatSettings.CHAT_SCROLL_SPEED_NORMAL);
  }
  getMessageArray() {
    return this._array ?? [];
  }
  dispose() {
    this._array = null;
  }
  get disposed() {
    return this._array == null;
  }
};
