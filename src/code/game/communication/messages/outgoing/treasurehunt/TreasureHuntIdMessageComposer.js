var TreasureHuntIdMessageComposer = class {
  static {
    __name(this, "TreasureHuntIdMessageComposer");
  }
  constructor(e) {
    this._huntId = e;
  }
  dispose() {}
  getMessageArray() {
    return [this._huntId];
  }
};
