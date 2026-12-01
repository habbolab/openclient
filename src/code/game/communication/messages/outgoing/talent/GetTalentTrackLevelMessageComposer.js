var GetTalentTrackLevelMessageComposer = class {
  static {
    __name(this, "GetTalentTrackLevelMessageComposer");
  }
  _data = [];
  constructor(e) {
    this._data.push(e);
  }
  getMessageArray() {
    return this._data;
  }
  dispose() {
    this._data = [];
  }
};
