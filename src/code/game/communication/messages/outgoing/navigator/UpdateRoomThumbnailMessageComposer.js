var UpdateRoomThumbnailMessageComposer = class {
  static {
    __name(this, "UpdateRoomThumbnailMessageComposer");
  }
  _data = [];
  constructor(flatId, backgroundImageId, frontImageId, objectCount) {
    this._data.push(flatId);
    this._data.push(backgroundImageId);
    this._data.push(frontImageId);
    this._data.push(objectCount);
  }
  addObj(position, imageId) {
    this._data.push(position);
    this._data.push(imageId);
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
