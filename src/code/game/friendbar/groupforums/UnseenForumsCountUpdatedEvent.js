var UnseenForumsCountUpdatedEvent = class extends FlashEvent {
  constructor(type, unseenForumsCount) {
    super(type);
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
