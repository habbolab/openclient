var GetTalentTrackLevelMessageComposer = class {
  static {
    __name(this, "GetTalentTrackLevelMessageComposer");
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
};
