var VariableFxSegmentedProgress = class {
  static {
    __name(this, "VariableFxSegmentedProgress");
  }
  static NO_SEGMENTS = 0;
  static MAX_SEGMENTS = 100;
  static resolveSegmentOverride(map) {
    let segmentsText = VariableFxColorType.readExtra(map, "segments");
    if (segmentsText == null || segmentsText.length === 0) return null;
    let segmentsNumber = Number(segmentsText);
    if (!isFinite(segmentsNumber)) return null;
    let segments = segmentsNumber | 0;
    return segments <= this.NO_SEGMENTS ? null : Math.min(this.MAX_SEGMENTS, segments);
  }
  static resolveSegmentCount(width, map, callback) {
    let segmentOverride = this.resolveSegmentOverride(map);
    return (segmentOverride ?? callback(width)) | 0;
  }
};
