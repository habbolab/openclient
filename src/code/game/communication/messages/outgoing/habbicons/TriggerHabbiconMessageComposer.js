var TriggerHabbiconMessageComposer = class {
  static {
    __name(this, "TriggerHabbiconMessageComposer");
  }
  constructor(e) {
    this._habbiconId = e;
  }
  getMessageArray() {
    return [this._habbiconId];
  }
  dispose() {}
};
