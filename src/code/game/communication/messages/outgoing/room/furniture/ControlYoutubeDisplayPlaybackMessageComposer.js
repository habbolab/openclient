var ControlYoutubeDisplayPlaybackMessageComposer = class {
  static {
    __name(this, "ControlYoutubeDisplayPlaybackMessageComposer");
  }
  _data;
  constructor(e, t) {
    this._data = [e, t];
  }
  getMessageArray() {
    return this._data ?? [];
  }
  dispose() {
    this._data = null;
  }
};
