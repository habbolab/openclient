var ChatBubbleWidth = class ChatBubbleWidth {
  static {
    __name(this, "ChatBubbleWidth");
  }
  static NORMAL = 350;
  static THIN = 240;
  static WIDE = 2e3;
  static accordingToRoomChatSetting(setting) {
    switch (setting) {
      case RoomChatSettings.CHAT_BUBBLE_WIDTH_NORMAL:
        return ChatBubbleWidth.NORMAL;
      case RoomChatSettings.CHAT_BUBBLE_WIDTH_THIN:
        return ChatBubbleWidth.THIN;
      case RoomChatSettings.CHAT_BUBBLE_WIDTH_WIDE:
        return ChatBubbleWidth.WIDE;
      default:
        return ChatBubbleWidth.NORMAL;
    }
  }
};
