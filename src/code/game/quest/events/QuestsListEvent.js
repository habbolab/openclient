var QuestsListEvent = class QuestsListEvent extends FlashEvent {
  constructor(type, quests, openWindow, bubbles = false, cancelable = false) {
    super(type, bubbles, cancelable);
    this._quests = quests;
    this._openWindow = openWindow;
  }
  static {
    __name(this, "QuestsListEvent");
  }
  static QUESTS = "qu_quests";
  static QUESTS_SEASONAL = "qe_quests_seasonal";
  get quests() {
    return this._quests;
  }
  get openWindow() {
    return this._openWindow;
  }
  clone() {
    return new QuestsListEvent(this.type, this._quests, this._openWindow, this.bubbles, this.cancelable);
  }
};
