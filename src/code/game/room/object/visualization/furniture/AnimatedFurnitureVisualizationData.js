var AnimatedFurnitureVisualizationData = class extends FurnitureVisualizationData {
  static {
    __name(this, "AnimatedFurnitureVisualizationData");
  }
  createSizeData(e, t, r) {
    return new AnimationSizeData(t, r);
  }
  processVisualizationElement(sizeData, t) {
    if (sizeData == null || t == null) return false;
    if (String(t.name()) === "animations") {
      let r = sizeData instanceof AnimationSizeData ? sizeData : null;
      return r != null ? r.defineAnimations(t) : false;
    }
    return super.processVisualizationElement(sizeData, t);
  }
  hasAnimation(e, t) {
    let sizeData = this.getSizeData(e);
    return sizeData instanceof AnimationSizeData ? sizeData.hasAnimation(t) : false;
  }
  getAnimationCount(e) {
    let sizeData = this.getSizeData(e);
    return sizeData instanceof AnimationSizeData ? sizeData.getAnimationCount() : 0;
  }
  getAnimationId(e, t) {
    let sizeData = this.getSizeData(e);
    return sizeData instanceof AnimationSizeData ? sizeData.getAnimationId(t) : 0;
  }
  isImmediateChange(e, t, r) {
    let sizeData = this.getSizeData(e);
    return sizeData instanceof AnimationSizeData ? sizeData.isImmediateChange(t, r) : false;
  }
  getStartFrame(e, t, r) {
    let sizeData = this.getSizeData(e);
    return sizeData instanceof AnimationSizeData ? sizeData.getStartFrame(t, r) : 0;
  }
  getFrame(e, t, r, a, s) {
    let sizeData = this.getSizeData(e);
    return sizeData instanceof AnimationSizeData ? sizeData.getFrame(t, r, a, s) : null;
  }
  getFrameFromSequence(e, t, r, a, s, o, d) {
    let sizeData = this.getSizeData(e);
    return sizeData instanceof AnimationSizeData ? sizeData.getFrameFromSequence(t, r, a, s, o, d) : null;
  }
};
