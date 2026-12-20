var AnimationSizeData = class extends SizeData {
  static {
    __name(this, "AnimationSizeData");
  }
  _animations = new HabboMap();
  _animationIds = [];
  dispose() {
    super.dispose();
    if (this._animations != null) {
      for (let i = 0; i < this._animations.length; i++) this._animations.getWithIndex(i)?.dispose();
      this._animations.dispose();
      this._animations = null;
    }
  }
  defineAnimations(e) {
    if (e == null) return true;
    let t = ["id"];
    for (let r of e.child("animation").toArray()) {
      if (!(r instanceof Object) || !("attribute" in r) || !XMLValidator.checkRequiredAttributes(r, t)) return false;
      let a = r;
      let s = Number.parseInt(String(a.attribute("id") ?? "0"), 10);
      let o = false;
      let d = String(a.attribute("transitionTo") ?? "");
      if (d.length > 0) {
        s = FurnitureAnimationData.getTransitionToAnimationId(Number.parseInt(d, 10));
        o = true;
      }
      let c = String(a.attribute("transitionFrom") ?? "");
      if (c.length > 0) {
        s = FurnitureAnimationData.getTransitionFromAnimationId(Number.parseInt(c, 10));
        o = true;
      }
      let animationData = this.createAnimationData();
      if (!animationData.initialize(a)) {
        animationData.dispose();
        return false;
      }
      let l = String(a.attribute("immediateChangeFrom") ?? "");
      if (l.length > 0) {
        let b = [];
        for (let _ of l.split(",")) {
          let u = Number.parseInt(_, 10);
          if (!Number.isNaN(u) && !b.includes(u)) {
            b.push(u);
          }
        }
        animationData.setImmediateChanges(b);
      }
      this._animations.add(s, animationData);
      if (!o) {
        this._animationIds.push(s);
      }
    }
    return true;
  }
  hasAnimation(e) {
    return this._animations.getValue(e) != null;
  }
  getAnimationCount() {
    return this._animationIds.length;
  }
  getAnimationId(e) {
    let animationCount = this.getAnimationCount();
    return e >= 0 && animationCount > 0 ? (this._animationIds[e % animationCount] ?? 0) : 0;
  }
  isImmediateChange(e, t) {
    return this._animations.getValue(e)?.isImmediateChange(t) ?? false;
  }
  getStartFrame(e, t) {
    return this._animations.getValue(e)?.getStartFrame(t) ?? 0;
  }
  getFrame(e, t, r, a) {
    return this._animations.getValue(e)?.getFrame(t, r, a) ?? null;
  }
  getFrameFromSequence(e, t, r, a, s, o) {
    return this._animations.getValue(e)?.getFrameFromSequence(t, r, a, s, o) ?? null;
  }
  createAnimationData() {
    return new FurnitureAnimationData();
  }
};
