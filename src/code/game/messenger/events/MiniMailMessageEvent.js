var MiniMailMessageEvent = class extends FlashEvent {
  constructor(type, unreadCount) {
    super(type, false, false);
    this._unreadCount = unreadCount;
  }
  static {
    __name(this, "MiniMailMessageEvent");
  }
  static NEW_MESSAGE_NOTIFICATION = "MMME_new";
  static UNREAD = "MMME_unread";
};
