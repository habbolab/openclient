var RoomThumbnailData = class RoomThumbnailData {
  static {
    __name(this, "RoomThumbnailData");
  }
  _bgImgId = 0;
  _frontImgId = 0;
  _objects = [];
  _disposed = false;
  constructor(e) {
    if (!e) return;
    this._bgImgId = e.readInteger();
    this._frontImgId = e.readInteger();
    let t = e.readInteger();
    for (let r = 0; r < t; r++) {
      let a = new RoomThumbnailObjectData();
      a.pos = e.readInteger();
      a.imgId = e.readInteger();
      this._objects.push(a);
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
  set bgImgId(e) {
    this._bgImgId = e;
  }
  get frontImgId() {
    return this._frontImgId;
  }
  set frontImgId(e) {
    this._frontImgId = e;
  }
  get objects() {
    return this._objects;
  }
  setDefaults() {
    this._bgImgId = 1;
    this._frontImgId = 0;
    let e = new RoomThumbnailObjectData();
    e.pos = 4;
    e.imgId = 1;
    this._objects.push(e);
  }
  getCopy() {
    let e = new RoomThumbnailData(null);
    e._bgImgId = this._bgImgId;
    e._frontImgId = this._frontImgId;
    for (let t of this._objects ?? []) e.objects.push(t.getCopy());
    return e;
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
