var RoomWidgetChatTypingMessage = class RoomWidgetChatTypingMessage extends RoomWidgetMessage {
  static {
    __name(this, "RoomWidgetChatTypingMessage");
  }
  static TYPING_STATUS = "RWCTM_TYPING_STATUS";
  _isTyping;
  constructor(isTyping) {
    super(RoomWidgetChatTypingMessage.TYPING_STATUS);
    this._isTyping = isTyping;
  }
  get isTyping() {
    return this._isTyping;
  }
};
