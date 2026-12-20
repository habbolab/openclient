var SetRoomSessionTagsMessageComposer = class {
  static {
    __name(this, "SetRoomSessionTagsMessageComposer");
  }
  _data = [];
  constructor(tag1, tag2) {
    this._data.push(tag1);
    this._data.push(tag2);
  }
  get disposed() {
    return false;
  }
  getMessageArray() {
    return this._data ?? [];
  }
  dispose() {
    this._data = null;
  }
};
