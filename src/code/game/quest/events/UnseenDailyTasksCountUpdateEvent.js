var UnseenDailyTasksCountUpdateEvent = class UnseenDailyTasksCountUpdateEvent extends FlashEvent {
  constructor(t, r = false, a = false) {
    super(UnseenDailyTasksCountUpdateEvent.TYPE, r, a);
    this._count = t;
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
