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
      let animationActionPart = new AnimationActionPart(r);
      this._actionParts.set(getXmlAttribute(r, "set-type"), animationActionPart);
      this._frameCount = Math.max(this._frameCount, animationActionPart.frames.length);
    }
    let t = getXmlChildren(e, "offsets")[0];
    for (let r of getXmlChildren(t, "frame")) {
      let xmlIntAttribute = getXmlIntAttribute(r, "id");
      this._frameCount = Math.max(this._frameCount, xmlIntAttribute);
      let habboMap = new HabboMap();
      this._bodyPartOffsets.add(xmlIntAttribute, habboMap);
      let o = getXmlChildren(r, "directions")[0];
      for (let c of getXmlChildren(o, "direction")) {
        let xmlIntAttribute = getXmlIntAttribute(c, "id");
        let habboMap2 = new HabboMap();
        habboMap.add(xmlIntAttribute, habboMap2);
        for (let b of getXmlChildren(c, "bodypart")) {
          let xmlAttribute = getXmlAttribute(b, "id");
          let u = b.hasAttribute("dx") ? getXmlIntAttribute(b, "dx") : 0;
          let p = b.hasAttribute("dy") ? getXmlIntAttribute(b, "dy") : 0;
          habboMap2.add(xmlAttribute, new FlashPoint(u, p));
        }
      }
      this._frameIndexes.push(xmlIntAttribute);
      let d = getXmlIntAttribute(r, "repeats");
      if (d > 1) for (; --d > 0;) this._frameIndexes.push(xmlIntAttribute);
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
