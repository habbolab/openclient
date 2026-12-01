var FurnitureAnimationData = class FurnitureAnimationData {
  static {
    __name(this, "AnimationData");
  }
  static DEFAULT_FRAME_NUMBER = 0;
  static TRANSITION_TO_ANIMATION_OFFSET = 1e6;
  static TRANSITION_FROM_ANIMATION_OFFSET = 2e6;
  _layers = new HabboMap();
  _frameCount = -1;
  _randomStart = false;
  _immediateChanges = null;
  static getTransitionToAnimationId(e) {
    return FurnitureAnimationData.TRANSITION_TO_ANIMATION_OFFSET + e;
  }
  static getTransitionFromAnimationId(e) {
    return FurnitureAnimationData.TRANSITION_FROM_ANIMATION_OFFSET + e;
  }
  static isTransitionToAnimation(e) {
    return (
      e >= FurnitureAnimationData.TRANSITION_TO_ANIMATION_OFFSET &&
      e < FurnitureAnimationData.TRANSITION_FROM_ANIMATION_OFFSET
    );
  }
  static isTransitionFromAnimation(e) {
    return e >= FurnitureAnimationData.TRANSITION_FROM_ANIMATION_OFFSET;
  }
  dispose() {
    if (this._layers != null) {
      for (let e = 0; e < this._layers.length; e++) this._layers.getWithIndex(e)?.dispose();
      this._layers.dispose();
      this._layers = null;
    }
    this._immediateChanges = null;
  }
  setImmediateChanges(e) {
    this._immediateChanges = e;
  }
  isImmediateChange(e) {
    return this._immediateChanges?.includes(e) ?? false;
  }
  getStartFrame(e) {
    return this._randomStart ? Math.floor(Math.random() * this._frameCount) : 0;
  }
  initialize(e) {
    let t = Number(String(e.attribute("randomStart") ?? "")) | 0;
    this._randomStart = t !== 0;
    let r = ["id"];
    for (let a of e.child("animationLayer").toArray()) {
      if (!(a instanceof Object) || !("attribute" in a) || !XMLValidator.checkRequiredAttributes(a, r)) return false;
      let s = a;
      let o = Number.parseInt(String(s.attribute("id") ?? "0"), 10);
      let d = this.getIntAttribute(s, "loopCount", 1);
      let c = this.getIntAttribute(s, "frameRepeat", 1);
      let f = this.getIntAttribute(s, "random", 0) !== 0;
      if (!this.addLayer(o, d, c, f, s)) return false;
    }
    return true;
  }
  getFrame(e, t, r) {
    return this._layers.getValue(t)?.getFrame(e, r) ?? null;
  }
  getFrameFromSequence(e, t, r, a, s) {
    return this._layers.getValue(t)?.getFrameFromSequence(e, r, a, s) ?? null;
  }
  addLayer(e, t, r, a, s) {
    let o = new FurnitureAnimationLayerData(t < 0 ? 0 : t, r < 1 ? 1 : r, a);
    let d = ["id"];
    for (let c of s.child("frameSequence").toArray()) {
      if (!(c instanceof Object) || !("attribute" in c)) {
        o.dispose();
        return false;
      }
      let f = c;
      let l = this.getIntAttribute(f, "loopCount", 1);
      let b = this.getIntAttribute(f, "random", 0) !== 0;
      let _ = o.addFrameSequence(l, b);
      for (let u of f.child("frame").toArray()) {
        if (!(u instanceof Object) || !("attribute" in u) || !XMLValidator.checkRequiredAttributes(u, d)) {
          o.dispose();
          return false;
        }
        let p = u;
        let m = this.getIntAttribute(p, "id");
        let v = this.getIntAttribute(p, "x");
        let w = this.getIntAttribute(p, "y");
        let I = this.getIntAttribute(p, "randomX");
        let C = this.getIntAttribute(p, "randomY");
        let E = this.readDirectionalOffsets(p);
        _.addFrame(m, v, w, I, C, E);
      }
      _.initialize();
    }
    o.calculateLength();
    this._layers.add(e, o);
    this._frameCount = Math.max(this._frameCount, o.frameCount);
    return true;
  }
  readDirectionalOffsets(e) {
    let t = null;
    let r = e.child("offsets");
    if (r.length() === 0) return null;
    let a = ["direction"];
    let [s] = r.toArray();
    if (!(s instanceof Object) || !("child" in s)) return null;
    let o = s;
    for (let d of o.child("offset").toArray()) {
      if (!(d instanceof Object) || !("attribute" in d) || !XMLValidator.checkRequiredAttributes(d, a)) continue;
      let c = d;
      let f = this.getIntAttribute(c, "direction");
      let l = this.getIntAttribute(c, "x");
      let b = this.getIntAttribute(c, "y");
      if (t == null) {
        t = new DirectionalOffsetData();
      }
      t.setOffset(f, l, b);
    }
    return t;
  }
  getIntAttribute(e, t, r = 0) {
    let a = String(e.attribute(t) ?? "");
    return a.length > 0 ? Number.parseInt(a, 10) : r;
  }
};
