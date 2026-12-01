var ActiveConversationsCountEvent = class ActiveConversationsCountEvent extends FlashEvent {
  constructor(t, r) {
    super(ActiveConversationsCountEvent.ACTIVE_MESSENGER_CONVERSATION_EVENT);
    this.activeConversationsCount = t;
    this.hasUnread = r;
  }
  static {
    __name(this, "ActiveConversationsCountEvent");
  }
  static ACTIVE_MESSENGER_CONVERSATION_EVENT = "AMC_EVENT";
};
