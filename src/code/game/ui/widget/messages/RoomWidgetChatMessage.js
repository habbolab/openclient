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
  constructor(type, text, chatType = RoomWidgetChatMessage.CHAT_TYPE_SPEAK, recipientName = "", styleId = 0) {
    super(type);
    this._text = text;
    this._chatType = chatType;
    this._recipientName = recipientName;
    this._styleId = styleId;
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
