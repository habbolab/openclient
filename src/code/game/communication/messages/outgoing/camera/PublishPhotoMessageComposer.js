var PublishPhotoMessageComposer = class {
  static {
    __name(this, "PublishPhotoMessageComposer");
  }
  _data = [];
  getMessageArray() {
    return this._data;
  }
  dispose() {
    this._data = [];
  }
};
