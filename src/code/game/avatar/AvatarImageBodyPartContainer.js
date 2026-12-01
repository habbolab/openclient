var AvatarImageBodyPartContainer = class {
  static {
    __name(this, "AvatarImageBodyPartContainer");
  }
  _image;
  _nativeTexture;
  _regPoint;
  _offset = new FlashPoint(0, 0);
  _isCacheable;
  _bodyPartFaceOffset;
  _ownsNativeTexture;
  constructor(e, t, r, a = null, s = null, o = false) {
    this._image = e;
    this._nativeTexture = s;
    this._regPoint = t;
    this._isCacheable = r;
    this._bodyPartFaceOffset = a;
    this._ownsNativeTexture = o;
    this.cleanPoints();
  }
  get isCacheable() {
    return this._isCacheable;
  }
  dispose() {
    this._image?.dispose();
    if (this._ownsNativeTexture) {
      this._nativeTexture?.destroy?.(true);
    }
    this._image = null;
    this._nativeTexture = null;
    this._regPoint = null;
    this._bodyPartFaceOffset = null;
  }
  get image() {
    return this._image;
  }
  get nativeTexture() {
    return this._nativeTexture;
  }
  get regPoint() {
    let e = (this._regPoint ?? new FlashPoint()).clone();
    e.offset(this._offset.x, this._offset.y);
    return e;
  }
  set offset(e) {
    this._offset = e;
    this.cleanPoints();
  }
  get faceOffset() {
    return this._bodyPartFaceOffset;
  }
  cleanPoints() {
    if (this._regPoint != null) {
      this._regPoint.x = Math.trunc(this._regPoint.x);
      this._regPoint.y = Math.trunc(this._regPoint.y);
    }
    this._offset.x = Math.trunc(this._offset.x);
    this._offset.y = Math.trunc(this._offset.y);
  }
};
