var ActiveConversationsCountEvent = class ActiveConversationsCountEvent extends FlashEvent {
  constructor(activeConversationsCount, hasUnread) {
    super(ActiveConversationsCountEvent.ACTIVE_MESSENGER_CONVERSATION_EVENT);
    this.activeConversationsCount = activeConversationsCount;
    this.hasUnread = hasUnread;
  }
  static {
    __name(this, "ActiveConversationsCountEvent");
  }
  static ACTIVE_MESSENGER_CONVERSATION_EVENT = "AMC_EVENT";
};
