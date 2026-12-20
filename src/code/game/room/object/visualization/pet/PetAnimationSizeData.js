var PetAnimationSizeData = class PetAnimationSizeData extends AnimationSizeData {
  static {
    __name(this, "PetAnimationSizeData");
  }
  static ANIMATION_NOT_DEFINED = -1;
  _postureAnimations = new HabboMap();
  _gestureAnimations = new HabboMap();
  _defaultPosture = null;
  definePostures(postures) {
    if (postures == null) return false;
    this._defaultPosture = XMLValidator.checkRequiredAttributes(postures, ["defaultPosture"])
      ? String(postures.attribute("defaultPosture") ?? "")
      : null;
    for (let element of postures.child("posture").toArray()) {
      if (
        typeof element != "object" ||
        element == null ||
        !("attribute" in element) ||
        !XMLValidator.checkRequiredAttributes(element, ["id", "animationId"])
      )
        return false;
      let attributedElement = element;
      let id = String(attributedElement.attribute("id") ?? "");
      let animationId = Number.parseInt(String(attributedElement.attribute("animationId") ?? "0"), 10);
      this._postureAnimations.add(id, animationId);
      if (this._defaultPosture == null) {
        this._defaultPosture = id;
      }
    }
    return this._defaultPosture != null && this._postureAnimations.getValue(this._defaultPosture) != null;
  }
  defineGestures(gestures) {
    if (gestures == null) return true;
    for (let element of gestures.child("gesture").toArray()) {
      if (
        typeof element != "object" ||
        element == null ||
        !("attribute" in element) ||
        !XMLValidator.checkRequiredAttributes(element, ["id", "animationId"])
      )
        return false;
      let attributedElement = element;
      let id = String(attributedElement.attribute("id") ?? "");
      let animationId = Number.parseInt(String(attributedElement.attribute("animationId") ?? "0"), 10);
      this._gestureAnimations.add(id, animationId);
    }
    return true;
  }
  getAnimationForPosture(posture) {
    let resolvedPosture =
      this._postureAnimations.getValue(posture) == null ? (this._defaultPosture ?? posture) : posture;
    return this._postureAnimations.getValue(resolvedPosture) ?? 0;
  }
  getGestureDisabled(posture) {
    return posture === "ded";
  }
  getAnimationForGesture(gesture) {
    return gesture == null
      ? PetAnimationSizeData.ANIMATION_NOT_DEFINED
      : (this._gestureAnimations.getValue(gesture) ?? PetAnimationSizeData.ANIMATION_NOT_DEFINED);
  }
  getPostureForAnimation(index, fallbackToDefault) {
    return index >= 0 && index < this._postureAnimations.length
      ? this._postureAnimations.getKey(index)
      : fallbackToDefault
        ? this._defaultPosture
        : null;
  }
  getGestureForAnimation(index) {
    return index >= 0 && index < this._gestureAnimations.length ? this._gestureAnimations.getKey(index) : null;
  }
  getGestureForAnimationId(animationId) {
    for (let gesture of this._gestureAnimations.getKeys())
      if (this._gestureAnimations.getValue(gesture) === animationId) return gesture;
    return null;
  }
  getPostureCount() {
    return this._postureAnimations.length;
  }
  getGestureCount() {
    return this._gestureAnimations.length;
  }
};
