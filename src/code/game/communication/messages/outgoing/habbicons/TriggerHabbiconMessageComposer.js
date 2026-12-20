var TriggerHabbiconMessageComposer = class {
  static {
    __name(this, "TriggerHabbiconMessageComposer");
  }
  constructor(habbiconId) {
    this._habbiconId = habbiconId;
  }
  getMessageArray() {
    return [this._habbiconId];
  }
  dispose() {}
};
