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
  constructor(
    image,
    regPoint,
    isCacheable,
    bodyPartFaceOffset = null,
    nativeTexture = null,
    ownsNativeTexture = false,
  ) {
    this._image = image;
    this._nativeTexture = nativeTexture;
    this._regPoint = regPoint;
    this._isCacheable = isCacheable;
    this._bodyPartFaceOffset = bodyPartFaceOffset;
    this._ownsNativeTexture = ownsNativeTexture;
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
    let point = (this._regPoint ?? new FlashPoint()).clone();
    point.offset(this._offset.x, this._offset.y);
    return point;
  }
  set offset(offset) {
    this._offset = offset;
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
