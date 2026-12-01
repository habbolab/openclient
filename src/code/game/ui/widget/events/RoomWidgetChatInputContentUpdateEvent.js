var RoomWidgetChatInputContentUpdateEvent = class RoomWidgetChatInputContentUpdateEvent extends RoomWidgetUpdateEvent {
  constructor(t, r = null, a = false, s = false) {
    super(RoomWidgetChatInputContentUpdateEvent.CHAT_INPUT_CONTENT, a, s);
    this.messageType = t;
    this.userName = r;
  }
  static {
    __name(this, "RoomWidgetChatInputContentUpdateEvent");
  }
  static CHAT_INPUT_CONTENT = "RWWCIDE_CHAT_INPUT_CONTENT";
  static MESSAGE_TYPE_SHOUT = "shout";
  static MESSAGE_TYPE_WHISPER = "whisper";
};
