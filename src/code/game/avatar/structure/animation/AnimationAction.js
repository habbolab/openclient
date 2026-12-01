var AnimationAction = class AnimationAction {
  static {
    __name(this, "AnimationAction");
  }
  static DEFAULT_OFFSET = new FlashPoint(0, 0);
  _id;
  _actionParts = new Map();
  _bodyPartOffsets = new HabboMap();
  _frameCount = 0;
  _frameIndexes = [];
  constructor(e) {
    this._id = getXmlAttribute(e, "id");
    for (let r of getXmlChildren(e, "part")) {
      let a = new AnimationActionPart(r);
      this._actionParts.set(getXmlAttribute(r, "set-type"), a);
      this._frameCount = Math.max(this._frameCount, a.frames.length);
    }
    let t = getXmlChildren(e, "offsets")[0];
    for (let r of getXmlChildren(t, "frame")) {
      let a = getXmlIntAttribute(r, "id");
      this._frameCount = Math.max(this._frameCount, a);
      let s = new HabboMap();
      this._bodyPartOffsets.add(a, s);
      let o = getXmlChildren(r, "directions")[0];
      for (let c of getXmlChildren(o, "direction")) {
        let f = getXmlIntAttribute(c, "id");
        let l = new HabboMap();
        s.add(f, l);
        for (let b of getXmlChildren(c, "bodypart")) {
          let _ = getXmlAttribute(b, "id");
          let u = b.hasAttribute("dx") ? getXmlIntAttribute(b, "dx") : 0;
          let p = b.hasAttribute("dy") ? getXmlIntAttribute(b, "dy") : 0;
          l.add(_, new FlashPoint(u, p));
        }
      }
      this._frameIndexes.push(a);
      let d = getXmlIntAttribute(r, "repeats");
      if (d > 1) for (; --d > 0;) this._frameIndexes.push(a);
    }
  }
  getPart(e) {
    return this._actionParts.get(e) ?? null;
  }
  get id() {
    return this._id;
  }
  get parts() {
    return this._actionParts;
  }
  get frameCount() {
    return this._frameCount;
  }
  getFrameBodyPartOffset(e, t, r) {
    if (this._frameIndexes.length === 0) return AnimationAction.DEFAULT_OFFSET;
    let a = t % this._frameIndexes.length;
    let s = this._frameIndexes[a];
    return this._bodyPartOffsets.getValue(s)?.getValue(e)?.getValue(r) ?? AnimationAction.DEFAULT_OFFSET;
  }
};
