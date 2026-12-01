var GetYoutubeDisplayStatusMessageComposer = class {
  static {
    __name(this, "GetYoutubeDisplayStatusMessageComposer");
  }
  _data;
  constructor(e) {
    this._data = [e];
  }
  getMessageArray() {
    return this._data ?? [];
  }
  dispose() {
    this._data = null;
  }
};
