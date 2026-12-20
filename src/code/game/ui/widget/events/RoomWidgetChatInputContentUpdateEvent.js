var RoomWidgetChatInputContentUpdateEvent = class RoomWidgetChatInputContentUpdateEvent extends RoomWidgetUpdateEvent {
  constructor(messageType, userName = null, bubbles = false, cancelable = false) {
    super(RoomWidgetChatInputContentUpdateEvent.CHAT_INPUT_CONTENT, bubbles, cancelable);
    this.messageType = messageType;
    this.userName = userName;
  }
  static {
    __name(this, "RoomWidgetChatInputContentUpdateEvent");
  }
  static CHAT_INPUT_CONTENT = "RWWCIDE_CHAT_INPUT_CONTENT";
  static MESSAGE_TYPE_SHOUT = "shout";
  static MESSAGE_TYPE_WHISPER = "whisper";
};
