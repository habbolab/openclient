var ProgressTreasureHuntMessageComposer = class {
  static {
    __name(this, "ProgressTreasureHuntMessageComposer");
  }
  constructor(e, t) {
    this._huntId = e;
    this._progressCode = t;
  }
  dispose() {}
  getMessageArray() {
    return [this._huntId, this._progressCode];
  }
};
