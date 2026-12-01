var RoomWidgetChatTypingMessage = class RoomWidgetChatTypingMessage extends RoomWidgetMessage {
  static {
    __name(this, "RoomWidgetChatTypingMessage");
  }
  static TYPING_STATUS = "RWCTM_TYPING_STATUS";
  _isTyping;
  constructor(e) {
    super(RoomWidgetChatTypingMessage.TYPING_STATUS);
    this._isTyping = e;
  }
  get isTyping() {
    return this._isTyping;
  }
};
