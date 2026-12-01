var AvatarImagePartContainer = class {
  static {
    __name(this, "AvatarImagePartContainer");
  }
  _bodyPartId;
  _partType;
  _flippedPartType;
  _partId;
  _color;
  _frames;
  _action;
  _isColorable;
  _isBlendable;
  _blendTransform;
  _paletteMapId;
  constructor(e, t, r, a, s, o, d, c, f = "", l = false, b = 1) {
    this._bodyPartId = e;
    this._partType = t;
    this._partId = r;
    this._color = a;
    this._frames = s ?? [0];
    this._action = o;
    this._isColorable = d;
    this._paletteMapId = c;
    this._flippedPartType = f;
    this._isBlendable = l;
    this._blendTransform = new ColorTransform(1, 1, 1, b);
    if (this._partType === "ey") {
      this._isColorable = false;
    }
  }
  getFrameIndex(e) {
    if (this._frames.length === 0) return 0;
    let t = e % this._frames.length;
    let r = this._frames[t];
    return r instanceof AnimationFrame ? r.number : t;
  }
  getFrameDefinition(e) {
    let t = e % this._frames.length;
    let r = this._frames[t];
    return r instanceof AnimationFrame ? r : null;
  }
  getCacheableKey(e) {
    let t = this.getFrameDefinition(e);
    return t != null
      ? `${this.partId}:${t.assetPartDefinition}:${t.number}`
      : `${this.partId}:${e % this._frames.length}`;
  }
  get bodyPartId() {
    return this._bodyPartId;
  }
  get partType() {
    return this._partType;
  }
  get partId() {
    return this._partId;
  }
  get color() {
    return this._color;
  }
  get action() {
    return this._action;
  }
  set isColorable(e) {
    this._isColorable = e;
  }
  get isColorable() {
    return this._isColorable;
  }
  get paletteMapId() {
    return this._paletteMapId;
  }
  get flippedPartType() {
    return this._flippedPartType;
  }
  get isBlendable() {
    return this._isBlendable;
  }
  get blendTransform() {
    return this._blendTransform;
  }
  toString() {
    return [this._bodyPartId, this._partType, this._partId].join(":");
  }
};
