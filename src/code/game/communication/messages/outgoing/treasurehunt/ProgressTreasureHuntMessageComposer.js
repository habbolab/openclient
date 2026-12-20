var ProgressTreasureHuntMessageComposer = class {
  static {
    __name(this, "ProgressTreasureHuntMessageComposer");
  }
  constructor(huntId, progressCode) {
    this._huntId = huntId;
    this._progressCode = progressCode;
  }
  dispose() {}
  getMessageArray() {
    return [this._huntId, this._progressCode];
  }
};
