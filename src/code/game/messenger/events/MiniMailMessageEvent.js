var MiniMailMessageEvent = class extends FlashEvent {
  constructor(t, r) {
    super(t, false, false);
    this._unreadCount = r;
  }
  static {
    __name(this, "MiniMailMessageEvent");
  }
  static NEW_MESSAGE_NOTIFICATION = "MMME_new";
  static UNREAD = "MMME_unread";
};
