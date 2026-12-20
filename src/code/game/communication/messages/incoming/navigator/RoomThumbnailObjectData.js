var RoomThumbnailObjectData = class RoomThumbnailObjectData {
  static {
    __name(this, "RoomThumbnailObjectData");
  }
  _pos = 0;
  _imgId = 0;
  getCopy() {
    let roomThumbnailObjectData = new RoomThumbnailObjectData();
    roomThumbnailObjectData._pos = this._pos;
    roomThumbnailObjectData._imgId = this._imgId;
    return roomThumbnailObjectData;
  }
  get pos() {
    return this._pos;
  }
  set pos(pos) {
    this._pos = pos;
  }
  get imgId() {
    return this._imgId;
  }
  set imgId(imgId) {
    this._imgId = imgId;
  }
};
