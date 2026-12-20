var AnimatedFurnitureVisualizationData = class extends FurnitureVisualizationData {
  static {
    __name(this, "AnimatedFurnitureVisualizationData");
  }
  createSizeData(size, layerCount, angle) {
    return new AnimationSizeData(layerCount, angle);
  }
  processVisualizationElement(sizeData, element) {
    if (sizeData == null || element == null) return false;
    if (String(element.name()) === "animations") {
      let animationSizeData = sizeData instanceof AnimationSizeData ? sizeData : null;
      return animationSizeData != null ? animationSizeData.defineAnimations(element) : false;
    }
    return super.processVisualizationElement(sizeData, element);
  }
  hasAnimation(scale, animationId) {
    let sizeData = this.getSizeData(scale);
    return sizeData instanceof AnimationSizeData ? sizeData.hasAnimation(animationId) : false;
  }
  getAnimationCount(scale) {
    let sizeData = this.getSizeData(scale);
    return sizeData instanceof AnimationSizeData ? sizeData.getAnimationCount() : 0;
  }
  getAnimationId(scale, index) {
    let sizeData = this.getSizeData(scale);
    return sizeData instanceof AnimationSizeData ? sizeData.getAnimationId(index) : 0;
  }
  isImmediateChange(scale, animationId, currentAnimationId) {
    let sizeData = this.getSizeData(scale);
    return sizeData instanceof AnimationSizeData ? sizeData.isImmediateChange(animationId, currentAnimationId) : false;
  }
  getStartFrame(scale, animationId, direction) {
    let sizeData = this.getSizeData(scale);
    return sizeData instanceof AnimationSizeData ? sizeData.getStartFrame(animationId, direction) : 0;
  }
  getFrame(scale, animationId, direction, layerId, frameCounter) {
    let sizeData = this.getSizeData(scale);
    return sizeData instanceof AnimationSizeData
      ? sizeData.getFrame(animationId, direction, layerId, frameCounter)
      : null;
  }
  getFrameFromSequence(scale, animationId, direction, layerId, sequenceId, sequenceOffset, frameCounter) {
    let sizeData = this.getSizeData(scale);
    return sizeData instanceof AnimationSizeData
      ? sizeData.getFrameFromSequence(animationId, direction, layerId, sequenceId, sequenceOffset, frameCounter)
      : null;
  }
};
