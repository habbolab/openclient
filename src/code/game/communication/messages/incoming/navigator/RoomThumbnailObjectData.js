var RoomThumbnailObjectData = class RoomThumbnailObjectData {
  static {
    __name(this, "RoomThumbnailObjectData");
  }
  _pos = 0;
  _imgId = 0;
  getCopy() {
    let e = new RoomThumbnailObjectData();
    e._pos = this._pos;
    e._imgId = this._imgId;
    return e;
  }
  get pos() {
    return this._pos;
  }
  set pos(e) {
    this._pos = e;
  }
  get imgId() {
    return this._imgId;
  }
  set imgId(e) {
    this._imgId = e;
  }
};
