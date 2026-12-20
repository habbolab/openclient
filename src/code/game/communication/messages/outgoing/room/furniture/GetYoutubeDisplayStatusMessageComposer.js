var GetYoutubeDisplayStatusMessageComposer = class {
  static {
    __name(this, "GetYoutubeDisplayStatusMessageComposer");
  }
  _data;
  constructor(furniId) {
    this._data = [furniId];
  }
  getMessageArray() {
    return this._data ?? [];
  }
  dispose() {
    this._data = null;
  }
};
