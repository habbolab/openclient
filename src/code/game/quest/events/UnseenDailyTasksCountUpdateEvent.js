var UnseenDailyTasksCountUpdateEvent = class UnseenDailyTasksCountUpdateEvent extends FlashEvent {
  constructor(count, bubbles = false, cancelable = false) {
    super(UnseenDailyTasksCountUpdateEvent.TYPE, bubbles, cancelable);
    this._count = count;
  }
  static {
    __name(this, "UnseenDailyTasksCountUpdateEvent");
  }
  static TYPE = "qe_udtcue";
  get count() {
    return this._count;
  }
  clone() {
    return new UnseenDailyTasksCountUpdateEvent(this._count, this.bubbles, this.cancelable);
  }
};
