var ActiveConversationEvent = class extends FlashEvent {
  constructor(t, r, a) {
    super(t, false, false);
    this.activeConversationsCount = r;
    this.hasUnread = a;
  }
  static {
    __name(this, "ActiveConversationEvent");
  }
  static ACTIVE_CONVERSATION_COUNT_CHANGED = "ACCE_changed";
};
