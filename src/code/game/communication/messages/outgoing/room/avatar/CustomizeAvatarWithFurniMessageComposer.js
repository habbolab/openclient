var CustomizeAvatarWithFurniMessageComposer = class {
  static {
    __name(this, "CustomizeAvatarWithFurniMessageComposer");
  }
  _data = [];
  constructor(objectId) {
    this._data.push(objectId);
  }
  getMessageArray() {
    return this._data ?? [];
  }
  dispose() {
    this._data = null;
  }
};
