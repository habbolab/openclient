var GetTalentTrackMessageComposer = class {
  static {
    __name(this, "GetTalentTrackMessageComposer");
  }
  _data = [];
  constructor(talentTrack) {
    this._data.push(talentTrack);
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
