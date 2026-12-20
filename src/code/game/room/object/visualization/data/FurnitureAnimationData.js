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
      for (let i = 0; i < this._layers.length; i++) this._layers.getWithIndex(i)?.dispose();
      this._layers.dispose();
      this._layers = null;
    }
    this._immediateChanges = null;
  }
  setImmediateChanges(immediateChanges) {
    this._immediateChanges = immediateChanges;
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
      let intAttribute = this.getIntAttribute(s, "loopCount", 1);
      let intAttribute2 = this.getIntAttribute(s, "frameRepeat", 1);
      let f = this.getIntAttribute(s, "random", 0) !== 0;
      if (!this.addLayer(o, intAttribute, intAttribute2, f, s)) return false;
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
    let furnitureAnimationLayerData = new FurnitureAnimationLayerData(t < 0 ? 0 : t, r < 1 ? 1 : r, a);
    let d = ["id"];
    for (let c of s.child("frameSequence").toArray()) {
      if (!(c instanceof Object) || !("attribute" in c)) {
        furnitureAnimationLayerData.dispose();
        return false;
      }
      let f = c;
      let intAttribute = this.getIntAttribute(f, "loopCount", 1);
      let b = this.getIntAttribute(f, "random", 0) !== 0;
      let _ = furnitureAnimationLayerData.addFrameSequence(intAttribute, b);
      for (let u of f.child("frame").toArray()) {
        if (!(u instanceof Object) || !("attribute" in u) || !XMLValidator.checkRequiredAttributes(u, d)) {
          furnitureAnimationLayerData.dispose();
          return false;
        }
        let p = u;
        let intAttribute = this.getIntAttribute(p, "id");
        let intAttribute2 = this.getIntAttribute(p, "x");
        let intAttribute3 = this.getIntAttribute(p, "y");
        let I = this.getIntAttribute(p, "randomX");
        let C = this.getIntAttribute(p, "randomY");
        let W = this.readDirectionalOffsets(p);
        _.addFrame(intAttribute, intAttribute2, intAttribute3, I, C, W);
      }
      _.initialize();
    }
    furnitureAnimationLayerData.calculateLength();
    this._layers.add(e, furnitureAnimationLayerData);
    this._frameCount = Math.max(this._frameCount, furnitureAnimationLayerData.frameCount);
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
      let intAttribute = this.getIntAttribute(c, "direction");
      let intAttribute2 = this.getIntAttribute(c, "x");
      let intAttribute3 = this.getIntAttribute(c, "y");
      if (t == null) {
        t = new DirectionalOffsetData();
      }
      t.setOffset(intAttribute, intAttribute2, intAttribute3);
    }
    return t;
  }
  getIntAttribute(e, t, r = 0) {
    let a = String(e.attribute(t) ?? "");
    return a.length > 0 ? Number.parseInt(a, 10) : r;
  }
};
