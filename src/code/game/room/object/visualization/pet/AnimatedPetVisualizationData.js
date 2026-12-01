var AnimatedPetVisualizationData = class extends AnimatedFurnitureVisualizationData {
  static {
    __name(this, "AnimatedPetVisualizationData");
  }
  _commonAssets = null;
  _isAllowedToTurnHead = true;
  set commonAssets(e) {
    this._commonAssets = e;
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
  processVisualizationElement(e, t) {
    if (e == null || t == null) return false;
    let r = e instanceof PetAnimationSizeData ? e : null;
    switch (String(t.name())) {
      case "postures":
        return r?.definePostures(t) ?? false;
      case "gestures":
        return r?.defineGestures(t) ?? false;
      default:
        return super.processVisualizationElement(e, t);
    }
  }
  getAnimationForPosture(e, t) {
    let r = this.getSizeData(e);
    return r instanceof PetAnimationSizeData ? r.getAnimationForPosture(t) : PetAnimationSizeData.ANIMATION_NOT_DEFINED;
  }
  getGestureDisabled(e, t) {
    let r = this.getSizeData(e);
    return r instanceof PetAnimationSizeData ? r.getGestureDisabled(t) : false;
  }
  getAnimationForGesture(e, t) {
    let r = this.getSizeData(e);
    return r instanceof PetAnimationSizeData ? r.getAnimationForGesture(t) : PetAnimationSizeData.ANIMATION_NOT_DEFINED;
  }
  getPostureForAnimation(e, t, r) {
    let a = this.getSizeData(e);
    return a instanceof PetAnimationSizeData ? a.getPostureForAnimation(t, r) : null;
  }
  getGestureForAnimation(e, t) {
    let r = this.getSizeData(e);
    return r instanceof PetAnimationSizeData ? r.getGestureForAnimation(t) : null;
  }
  getGestureForAnimationId(e, t) {
    let r = this.getSizeData(e);
    return r instanceof PetAnimationSizeData ? r.getGestureForAnimationId(t) : null;
  }
  getPostureCount(e) {
    let t = this.getSizeData(e);
    return t instanceof PetAnimationSizeData ? t.getPostureCount() : 0;
  }
  getGestureCount(e) {
    let t = this.getSizeData(e);
    return t instanceof PetAnimationSizeData ? t.getGestureCount() : 0;
  }
};
