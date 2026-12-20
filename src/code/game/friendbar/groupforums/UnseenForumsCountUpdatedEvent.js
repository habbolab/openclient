var UnseenForumsCountUpdatedEvent = class extends FlashEvent {
  constructor(t, unseenForumsCount) {
    super(t);
    this._unseenForumsCount = unseenForumsCount;
  }
  static {
    __name(this, "UnseenForumsCountUpdatedEvent");
  }
  static TYPE = "UNSEEN_FORUMS_COUNT";
  get unseenForumsCount() {
    return this._unseenForumsCount;
  }
};
