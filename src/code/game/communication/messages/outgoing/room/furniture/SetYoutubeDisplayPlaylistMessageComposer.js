var SetYoutubeDisplayPlaylistMessageComposer = class {
  static {
    __name(this, "SetYoutubeDisplayPlaylistMessageComposer");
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
