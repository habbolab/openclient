var GetTalentTrackMessageComposer = class {
  static {
    __name(this, "GetTalentTrackMessageComposer");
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
  get disposed() {
    return false;
  }
};
