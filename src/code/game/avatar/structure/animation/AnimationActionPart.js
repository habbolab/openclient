var AnimationActionPart = class {
  static {
    __name(this, "AnimationActionPart");
  }
  _frames;
  constructor(e) {
    this._frames = [];
    for (let t of getXmlChildren(e, "frame")) {
      this._frames.push(new AnimationFrame(t));
      let r = getXmlIntAttribute(t, "repeats");
      if (r > 1) for (; --r > 0;) this._frames.push(this._frames[this._frames.length - 1]);
    }
  }
  get frames() {
    return this._frames;
  }
};
