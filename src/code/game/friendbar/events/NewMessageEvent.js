var NewMessageEvent = class NewMessageEvent extends FlashEvent {
  constructor(t, r) {
    super(NewMessageEvent.NEW_INSTANT_MESSAGE, false, false);
    this.notify = t;
    this.senderId = r;
  }
  static {
    __name(this, "NewMessageEvent");
  }
  static NEW_INSTANT_MESSAGE = "FBE_MESSAGE";
};
