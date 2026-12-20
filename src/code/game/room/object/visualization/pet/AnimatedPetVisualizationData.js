var AnimatedPetVisualizationData = class extends AnimatedFurnitureVisualizationData {
  static {
    __name(this, "AnimatedPetVisualizationData");
  }
  _commonAssets = null;
  _isAllowedToTurnHead = true;
  set commonAssets(commonAssets) {
    this._commonAssets = commonAssets;
  }
  get commonAssets() {
    return this._commonAssets;
  }
  get isAllowedToTurnHead() {
    return this._isAllowedToTurnHead;
  }
  defineVisualizations(xml) {
    let graphics = xml.child("graphics").toArray()[0];
    if (graphics != null && typeof graphics == "object" && "attribute" in graphics) {
      this._isAllowedToTurnHead = String(graphics.attribute("disableheadturn") ?? "") !== "1";
    } else {
      this._isAllowedToTurnHead = true;
    }
    return super.defineVisualizations(xml);
  }
  createSizeData(size, layerCount, angle) {
    return size > 1 ? new PetAnimationSizeData(layerCount, angle) : new AnimationSizeData(layerCount, angle);
  }
  processVisualizationElement(sizeData, element) {
    if (sizeData == null || element == null) return false;
    let petSizeData = sizeData instanceof PetAnimationSizeData ? sizeData : null;
    switch (String(element.name())) {
      case "postures":
        return petSizeData?.definePostures(element) ?? false;
      case "gestures":
        return petSizeData?.defineGestures(element) ?? false;
      default:
        return super.processVisualizationElement(sizeData, element);
    }
  }
  getAnimationForPosture(size, posture) {
    let sizeData = this.getSizeData(size);
    return sizeData instanceof PetAnimationSizeData
      ? sizeData.getAnimationForPosture(posture)
      : PetAnimationSizeData.ANIMATION_NOT_DEFINED;
  }
  getGestureDisabled(size, posture) {
    let sizeData = this.getSizeData(size);
    return sizeData instanceof PetAnimationSizeData ? sizeData.getGestureDisabled(posture) : false;
  }
  getAnimationForGesture(size, gesture) {
    let sizeData = this.getSizeData(size);
    return sizeData instanceof PetAnimationSizeData
      ? sizeData.getAnimationForGesture(gesture)
      : PetAnimationSizeData.ANIMATION_NOT_DEFINED;
  }
  getPostureForAnimation(size, index, fallbackToDefault) {
    let sizeData = this.getSizeData(size);
    return sizeData instanceof PetAnimationSizeData ? sizeData.getPostureForAnimation(index, fallbackToDefault) : null;
  }
  getGestureForAnimation(size, index) {
    let sizeData = this.getSizeData(size);
    return sizeData instanceof PetAnimationSizeData ? sizeData.getGestureForAnimation(index) : null;
  }
  getGestureForAnimationId(size, animationId) {
    let sizeData = this.getSizeData(size);
    return sizeData instanceof PetAnimationSizeData ? sizeData.getGestureForAnimationId(animationId) : null;
  }
  getPostureCount(size) {
    let sizeData = this.getSizeData(size);
    return sizeData instanceof PetAnimationSizeData ? sizeData.getPostureCount() : 0;
  }
  getGestureCount(size) {
    let sizeData = this.getSizeData(size);
    return sizeData instanceof PetAnimationSizeData ? sizeData.getGestureCount() : 0;
  }
};
