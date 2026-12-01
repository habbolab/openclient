var SaveWardrobeOutfitMessageComposer = class {
  static {
    __name(this, "SaveWardrobeOutfitMessageComposer");
  }
  _data = [];
  constructor(e, t, r) {
    this._data.push(e);
    this._data.push(t);
    this._data.push(r);
  }
  dispose() {
    this._data = [];
  }
  getMessageArray() {
    return this._data ?? [];
  }
};
