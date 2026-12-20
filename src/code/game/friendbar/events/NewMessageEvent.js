var NewMessageEvent = class NewMessageEvent extends FlashEvent {
  constructor(notify, senderId) {
    super(NewMessageEvent.NEW_INSTANT_MESSAGE, false, false);
    this.notify = notify;
    this.senderId = senderId;
  }
  static {
    __name(this, "NewMessageEvent");
  }
  static NEW_INSTANT_MESSAGE = "FBE_MESSAGE";
};
