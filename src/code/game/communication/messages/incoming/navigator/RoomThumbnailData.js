var RoomThumbnailData = class RoomThumbnailData {
  static {
    __name(this, "RoomThumbnailData");
  }
  _bgImgId = 0;
  _frontImgId = 0;
  _objects = [];
  _disposed = false;
  constructor(wrapper) {
    if (!wrapper) return;
    this._bgImgId = wrapper.readInteger();
    this._frontImgId = wrapper.readInteger();
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) {
      let roomThumbnailObjectData = new RoomThumbnailObjectData();
      roomThumbnailObjectData.pos = wrapper.readInteger();
      roomThumbnailObjectData.imgId = wrapper.readInteger();
      this._objects.push(roomThumbnailObjectData);
    }
    if (this._bgImgId === 0) {
      this.setDefaults();
    }
  }
  get disposed() {
    return this._disposed;
  }
  get bgImgId() {
    return this._bgImgId;
  }
  set bgImgId(bgImgId) {
    this._bgImgId = bgImgId;
  }
  get frontImgId() {
    return this._frontImgId;
  }
  set frontImgId(frontImgId) {
    this._frontImgId = frontImgId;
  }
  get objects() {
    return this._objects;
  }
  setDefaults() {
    this._bgImgId = 1;
    this._frontImgId = 0;
    let roomThumbnailObjectData = new RoomThumbnailObjectData();
    roomThumbnailObjectData.pos = 4;
    roomThumbnailObjectData.imgId = 1;
    this._objects.push(roomThumbnailObjectData);
  }
  getCopy() {
    let roomThumbnailData = new RoomThumbnailData(null);
    roomThumbnailData._bgImgId = this._bgImgId;
    roomThumbnailData._frontImgId = this._frontImgId;
    for (let t of this._objects ?? []) roomThumbnailData.objects.push(t.getCopy());
    return roomThumbnailData;
  }
  dispose() {
    if (!this._disposed) {
      this._disposed = true;
      this._objects = null;
    }
  }
  getAsString() {
    let e = this._frontImgId + ";";
    e += this._bgImgId + ";";
    for (let t of this._objects ?? []) e += t.imgId + "," + t.pos + ";";
    return e;
  }
};
