var ActiveConversationEvent = class extends FlashEvent {
  constructor(type, activeConversationsCount, hasUnread) {
    super(type, false, false);
    this.activeConversationsCount = activeConversationsCount;
    this.hasUnread = hasUnread;
  }
  static {
    __name(this, "ActiveConversationEvent");
  }
  static ACTIVE_CONVERSATION_COUNT_CHANGED = "ACCE_changed";
};
