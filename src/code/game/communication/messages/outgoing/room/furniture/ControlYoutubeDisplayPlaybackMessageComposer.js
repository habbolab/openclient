var ControlYoutubeDisplayPlaybackMessageComposer = class {
  static {
    __name(this, "ControlYoutubeDisplayPlaybackMessageComposer");
  }
  _data;
  constructor(furniId, command) {
    this._data = [furniId, command];
  }
  getMessageArray() {
    return this._data ?? [];
  }
  dispose() {
    this._data = null;
  }
};
