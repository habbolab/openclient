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
  defineVisualizations(e) {
    let t = e.child("graphics").toArray()[0];
    if (t != null && typeof t == "object" && "attribute" in t) {
      this._isAllowedToTurnHead = String(t.attribute("disableheadturn") ?? "") !== "1";
    } else {
      this._isAllowedToTurnHead = true;
    }
    return super.defineVisualizations(e);
  }
  createSizeData(e, t, r) {
    return e > 1 ? new PetAnimationSizeData(t, r) : new AnimationSizeData(t, r);
  }
  processVisualizationElement(sizeData, t) {
    if (sizeData == null || t == null) return false;
    let r = sizeData instanceof PetAnimationSizeData ? sizeData : null;
    switch (String(t.name())) {
      case "postures":
        return r?.definePostures(t) ?? false;
      case "gestures":
        return r?.defineGestures(t) ?? false;
      default:
        return super.processVisualizationElement(sizeData, t);
    }
  }
  getAnimationForPosture(e, t) {
    let sizeData = this.getSizeData(e);
    return sizeData instanceof PetAnimationSizeData
      ? sizeData.getAnimationForPosture(t)
      : PetAnimationSizeData.ANIMATION_NOT_DEFINED;
  }
  getGestureDisabled(e, t) {
    let sizeData = this.getSizeData(e);
    return sizeData instanceof PetAnimationSizeData ? sizeData.getGestureDisabled(t) : false;
  }
  getAnimationForGesture(e, t) {
    let sizeData = this.getSizeData(e);
    return sizeData instanceof PetAnimationSizeData
      ? sizeData.getAnimationForGesture(t)
      : PetAnimationSizeData.ANIMATION_NOT_DEFINED;
  }
  getPostureForAnimation(e, t, r) {
    let sizeData = this.getSizeData(e);
    return sizeData instanceof PetAnimationSizeData ? sizeData.getPostureForAnimation(t, r) : null;
  }
  getGestureForAnimation(e, t) {
    let sizeData = this.getSizeData(e);
    return sizeData instanceof PetAnimationSizeData ? sizeData.getGestureForAnimation(t) : null;
  }
  getGestureForAnimationId(e, t) {
    let sizeData = this.getSizeData(e);
    return sizeData instanceof PetAnimationSizeData ? sizeData.getGestureForAnimationId(t) : null;
  }
  getPostureCount(e) {
    let sizeData = this.getSizeData(e);
    return sizeData instanceof PetAnimationSizeData ? sizeData.getPostureCount() : 0;
  }
  getGestureCount(e) {
    let sizeData = this.getSizeData(e);
    return sizeData instanceof PetAnimationSizeData ? sizeData.getGestureCount() : 0;
  }
};
