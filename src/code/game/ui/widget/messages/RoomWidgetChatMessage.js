var RoomWidgetChatMessage = class RoomWidgetChatMessage extends RoomWidgetMessage {
  static {
    __name(this, "RoomWidgetChatMessage");
  }
  static CHAT_TYPE_SHOUT = 2;
  static CHAT_TYPE_SPEAK = 0;
  static CHAT_TYPE_WHISPER = 1;
  static WIDGET_MESSAGE_CHAT = "RWCM_MESSAGE_CHAT";
  _chatType;
  _text;
  _recipientName;
  _styleId;
  constructor(e, t, r = RoomWidgetChatMessage.CHAT_TYPE_SPEAK, a = "", s = 0) {
    super(e);
    this._text = t;
    this._chatType = r;
    this._recipientName = a;
    this._styleId = s;
  }
  get chatType() {
    return this._chatType;
  }
  get text() {
    return this._text;
  }
  get recipientName() {
    return this._recipientName;
  }
  get styleId() {
    return this._styleId;
  }
};
