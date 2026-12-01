var AnimatedPaintColor = class AnimatedPaintColor {
  static {
    __name(this, "AnimatedPaintColor");
  }
  _color;
  _dynamicBandIndex = null;
  _targetRgb = -1;
  _bandDirection = 0;
  constructor(e) {
    this._color = new VariableFxAnimatedColor(e);
  }
  get value() {
    return this._color.value;
  }
  get argb() {
    return (4278190080 | this._color.value) >>> 0;
  }
  snapTo(e, t) {
    let r = this.resolvePaintColor(e);
    let a = r.rgb & 16777215;
    this._color.snapTo(a, t);
    this._dynamicBandIndex = r.dynamicBandIndex ?? null;
    this._targetRgb = a;
    this._bandDirection = 0;
  }
  setTarget(e, t) {
    this.syncTarget(e, t);
  }
  needsUpdate(e) {
    return this._color.needsUpdate(e);
  }
  update(e, t) {
    let r = this.syncTarget(e, t);
    let a = this._color.update(t);
    let s = this.syncTarget(e, t);
    return r || a || s;
  }
  syncTarget(e, t) {
    let r = this.resolvePaintColor(e);
    if (r.snapTransition === true) return this.snapColorTarget(r.rgb, null, t);
    let a = r.dynamicBandIndex ?? null;
    if (a == null) return this.setColorTarget(r.rgb, null, t);
    let s = this.resolveNextDynamicBandIndex(a | 0);
    let o = VariableFxColorType.resolveDynamicPaintBandRgb(e.color, s);
    return this.setColorTarget(o == null ? r.rgb : o >>> 0, s, t);
  }
  setColorTarget(e, t, r) {
    let a = e & 16777215;
    if (this._targetRgb === a && this._dynamicBandIndex === t) return false;
    let s = this._dynamicBandIndex;
    this._color.setTarget(a, r);
    this._dynamicBandIndex = t;
    this._targetRgb = a;
    this._bandDirection = s != null && t != null ? AnimatedPaintColor.sign((t | 0) - (s | 0)) : 0;
    return true;
  }
  snapColorTarget(e, t, r) {
    let a = e & 16777215;
    return this._targetRgb === a && this._dynamicBandIndex === t && this._color.value === a
      ? false
      : (this._color.snapTo(a, r),
        (this._dynamicBandIndex = t),
        (this._targetRgb = a),
        (this._bandDirection = 0),
        true);
  }
  resolveNextDynamicBandIndex(e) {
    if (this._dynamicBandIndex == null) return e;
    if (e === (this._dynamicBandIndex | 0)) return this._dynamicBandIndex | 0;
    let t = AnimatedPaintColor.sign(e - (this._dynamicBandIndex | 0));
    return !this.isAtTarget() && t === this._bandDirection
      ? this._dynamicBandIndex | 0
      : this.isAtTarget()
        ? (this._dynamicBandIndex | 0) + t
        : e;
  }
  isAtTarget() {
    return this._color.value === this._targetRgb;
  }
  resolvePaintColor(e) {
    return VariableFxColorType.resolveTargetPaintColor(e.color, e.extra, e.progress, e.statusExtra);
  }
  static sign(e) {
    return e > 0 ? 1 : e < 0 ? -1 : 0;
  }
};
