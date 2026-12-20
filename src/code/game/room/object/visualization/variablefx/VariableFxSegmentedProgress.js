var VariableFxSegmentedProgress = class {
  static {
    __name(this, "VariableFxSegmentedProgress");
  }
  static NO_SEGMENTS = 0;
  static MAX_SEGMENTS = 100;
  static resolveSegmentOverride(map) {
    let t = VariableFxColorType.readExtra(map, "segments");
    if (t == null || t.length === 0) return null;
    let r = Number(t);
    if (!isFinite(r)) return null;
    let a = r | 0;
    return a <= this.NO_SEGMENTS ? null : Math.min(this.MAX_SEGMENTS, a);
  }
  static resolveSegmentCount(e, map, callback) {
    let a = this.resolveSegmentOverride(map);
    return (a ?? callback(e)) | 0;
  }
};
