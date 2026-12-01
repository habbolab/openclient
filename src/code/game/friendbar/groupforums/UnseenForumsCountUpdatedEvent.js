var UnseenForumsCountUpdatedEvent = class extends FlashEvent {
  constructor(t, r) {
    super(t);
    this._unseenForumsCount = r;
  }
  static {
    __name(this, "UnseenForumsCountUpdatedEvent");
  }
  static TYPE = "UNSEEN_FORUMS_COUNT";
  get unseenForumsCount() {
    return this._unseenForumsCount;
  }
};
