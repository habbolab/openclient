var PetAnimationSizeData = class PetAnimationSizeData extends AnimationSizeData {
  static {
    __name(this, "PetAnimationSizeData");
  }
  static ANIMATION_NOT_DEFINED = -1;
  _postureAnimations = new HabboMap();
  _gestureAnimations = new HabboMap();
  _defaultPosture = null;
  definePostures(e) {
    if (e == null) return false;
    this._defaultPosture = XMLValidator.checkRequiredAttributes(e, ["defaultPosture"])
      ? String(e.attribute("defaultPosture") ?? "")
      : null;
    for (let t of e.child("posture").toArray()) {
      if (
        typeof t != "object" ||
        t == null ||
        !("attribute" in t) ||
        !XMLValidator.checkRequiredAttributes(t, ["id", "animationId"])
      )
        return false;
      let r = t;
      let a = String(r.attribute("id") ?? "");
      let s = Number.parseInt(String(r.attribute("animationId") ?? "0"), 10);
      this._postureAnimations.add(a, s);
      if (this._defaultPosture == null) {
        this._defaultPosture = a;
      }
    }
    return this._defaultPosture != null && this._postureAnimations.getValue(this._defaultPosture) != null;
  }
  defineGestures(e) {
    if (e == null) return true;
    for (let t of e.child("gesture").toArray()) {
      if (
        typeof t != "object" ||
        t == null ||
        !("attribute" in t) ||
        !XMLValidator.checkRequiredAttributes(t, ["id", "animationId"])
      )
        return false;
      let r = t;
      let a = String(r.attribute("id") ?? "");
      let s = Number.parseInt(String(r.attribute("animationId") ?? "0"), 10);
      this._gestureAnimations.add(a, s);
    }
    return true;
  }
  getAnimationForPosture(e) {
    let t = this._postureAnimations.getValue(e) == null ? (this._defaultPosture ?? e) : e;
    return this._postureAnimations.getValue(t) ?? 0;
  }
  getGestureDisabled(e) {
    return e === "ded";
  }
  getAnimationForGesture(e) {
    return e == null
      ? PetAnimationSizeData.ANIMATION_NOT_DEFINED
      : (this._gestureAnimations.getValue(e) ?? PetAnimationSizeData.ANIMATION_NOT_DEFINED);
  }
  getPostureForAnimation(e, t) {
    return e >= 0 && e < this._postureAnimations.length
      ? this._postureAnimations.getKey(e)
      : t
        ? this._defaultPosture
        : null;
  }
  getGestureForAnimation(e) {
    return e >= 0 && e < this._gestureAnimations.length ? this._gestureAnimations.getKey(e) : null;
  }
  getGestureForAnimationId(e) {
    for (let t of this._gestureAnimations.getKeys()) if (this._gestureAnimations.getValue(t) === e) return t;
    return null;
  }
  getPostureCount() {
    return this._postureAnimations.length;
  }
  getGestureCount() {
    return this._gestureAnimations.length;
  }
};
