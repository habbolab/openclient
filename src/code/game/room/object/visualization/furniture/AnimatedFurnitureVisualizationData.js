var AnimatedFurnitureVisualizationData = class extends FurnitureVisualizationData {
  static {
    __name(this, "AnimatedFurnitureVisualizationData");
  }
  createSizeData(e, t, r) {
    return new AnimationSizeData(t, r);
  }
  processVisualizationElement(e, t) {
    if (e == null || t == null) return false;
    if (String(t.name()) === "animations") {
      let r = e instanceof AnimationSizeData ? e : null;
      return r != null ? r.defineAnimations(t) : false;
    }
    return super.processVisualizationElement(e, t);
  }
  hasAnimation(e, t) {
    let r = this.getSizeData(e);
    return r instanceof AnimationSizeData ? r.hasAnimation(t) : false;
  }
  getAnimationCount(e) {
    let t = this.getSizeData(e);
    return t instanceof AnimationSizeData ? t.getAnimationCount() : 0;
  }
  getAnimationId(e, t) {
    let r = this.getSizeData(e);
    return r instanceof AnimationSizeData ? r.getAnimationId(t) : 0;
  }
  isImmediateChange(e, t, r) {
    let a = this.getSizeData(e);
    return a instanceof AnimationSizeData ? a.isImmediateChange(t, r) : false;
  }
  getStartFrame(e, t, r) {
    let a = this.getSizeData(e);
    return a instanceof AnimationSizeData ? a.getStartFrame(t, r) : 0;
  }
  getFrame(e, t, r, a, s) {
    let o = this.getSizeData(e);
    return o instanceof AnimationSizeData ? o.getFrame(t, r, a, s) : null;
  }
  getFrameFromSequence(e, t, r, a, s, o, d) {
    let c = this.getSizeData(e);
    return c instanceof AnimationSizeData ? c.getFrameFromSequence(t, r, a, s, o, d) : null;
  }
};
