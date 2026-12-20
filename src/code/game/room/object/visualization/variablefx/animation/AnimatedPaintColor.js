var AnimatedPaintColor = class AnimatedPaintColor {
  static {
    __name(this, "AnimatedPaintColor");
  }
  _color;
  _dynamicBandIndex = null;
  _targetRgb = -1;
  _bandDirection = 0;
  constructor(durationMs) {
    this._color = new VariableFxAnimatedColor(durationMs);
  }
  get value() {
    return this._color.value;
  }
  get argb() {
    return (4278190080 | this._color.value) >>> 0;
  }
  snapTo(paint, timeMs) {
    let paintColor = this.resolvePaintColor(paint);
    let rgb = paintColor.rgb & 16777215;
    this._color.snapTo(rgb, timeMs);
    this._dynamicBandIndex = paintColor.dynamicBandIndex ?? null;
    this._targetRgb = rgb;
    this._bandDirection = 0;
  }
  setTarget(paint, timeMs) {
    this.syncTarget(paint, timeMs);
  }
  needsUpdate(timeMs) {
    return this._color.needsUpdate(timeMs);
  }
  update(paint, timeMs) {
    let targetChanged = this.syncTarget(paint, timeMs);
    let colorChanged = this._color.update(timeMs);
    let targetChangedAfter = this.syncTarget(paint, timeMs);
    return targetChanged || colorChanged || targetChangedAfter;
  }
  syncTarget(paint, timeMs) {
    let paintColor = this.resolvePaintColor(paint);
    if (paintColor.snapTransition === true) return this.snapColorTarget(paintColor.rgb, null, timeMs);
    let dynamicBandIndex = paintColor.dynamicBandIndex ?? null;
    if (dynamicBandIndex == null) return this.setColorTarget(paintColor.rgb, null, timeMs);
    let nextBandIndex = this.resolveNextDynamicBandIndex(dynamicBandIndex | 0);
    let bandRgb = VariableFxColorType.resolveDynamicPaintBandRgb(paint.color, nextBandIndex);
    return this.setColorTarget(bandRgb == null ? paintColor.rgb : bandRgb >>> 0, nextBandIndex, timeMs);
  }
  setColorTarget(rgb, dynamicBandIndex, timeMs) {
    let targetRgb = rgb & 16777215;
    if (this._targetRgb === targetRgb && this._dynamicBandIndex === dynamicBandIndex) return false;
    let dynamicBandIndex2 = this._dynamicBandIndex;
    this._color.setTarget(targetRgb, timeMs);
    this._dynamicBandIndex = dynamicBandIndex;
    this._targetRgb = targetRgb;
    this._bandDirection =
      dynamicBandIndex2 != null && dynamicBandIndex != null
        ? AnimatedPaintColor.sign((dynamicBandIndex | 0) - (dynamicBandIndex2 | 0))
        : 0;
    return true;
  }
  snapColorTarget(rgb, dynamicBandIndex, timeMs) {
    let targetRgb = rgb & 16777215;
    return this._targetRgb === targetRgb &&
      this._dynamicBandIndex === dynamicBandIndex &&
      this._color.value === targetRgb
      ? false
      : (this._color.snapTo(targetRgb, timeMs),
        (this._dynamicBandIndex = dynamicBandIndex),
        (this._targetRgb = targetRgb),
        (this._bandDirection = 0),
        true);
  }
  resolveNextDynamicBandIndex(bandIndex) {
    if (this._dynamicBandIndex == null) return bandIndex;
    if (bandIndex === (this._dynamicBandIndex | 0)) return this._dynamicBandIndex | 0;
    let direction = AnimatedPaintColor.sign(bandIndex - (this._dynamicBandIndex | 0));
    return !this.isAtTarget() && direction === this._bandDirection
      ? this._dynamicBandIndex | 0
      : this.isAtTarget()
        ? (this._dynamicBandIndex | 0) + direction
        : bandIndex;
  }
  isAtTarget() {
    return this._color.value === this._targetRgb;
  }
  resolvePaintColor(paint) {
    return VariableFxColorType.resolveTargetPaintColor(paint.color, paint.extra, paint.progress, paint.statusExtra);
  }
  static sign(value) {
    return value > 0 ? 1 : value < 0 ? -1 : 0;
  }
};
