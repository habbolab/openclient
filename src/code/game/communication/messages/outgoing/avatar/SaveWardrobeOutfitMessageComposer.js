var SaveWardrobeOutfitMessageComposer = class {
  static {
    __name(this, "SaveWardrobeOutfitMessageComposer");
  }
  _data = [];
  constructor(slotId, figureString, gender) {
    this._data.push(slotId);
    this._data.push(figureString);
    this._data.push(gender);
  }
  dispose() {
    this._data = [];
  }
  getMessageArray() {
    return this._data ?? [];
  }
};
