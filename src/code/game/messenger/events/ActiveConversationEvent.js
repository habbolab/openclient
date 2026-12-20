var ActiveConversationEvent = class extends FlashEvent {
  constructor(t, activeConversationsCount, hasUnread) {
    super(t, false, false);
    this.activeConversationsCount = activeConversationsCount;
    this.hasUnread = hasUnread;
  }
  static {
    __name(this, "ActiveConversationEvent");
  }
  static ACTIVE_CONVERSATION_COUNT_CHANGED = "ACCE_changed";
};
