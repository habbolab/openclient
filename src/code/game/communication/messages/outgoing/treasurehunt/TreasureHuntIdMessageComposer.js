var TreasureHuntIdMessageComposer = class {
  static {
    __name(this, "TreasureHuntIdMessageComposer");
  }
  constructor(huntId) {
    this._huntId = huntId;
  }
  dispose() {}
  getMessageArray() {
    return [this._huntId];
  }
};
