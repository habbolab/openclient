var AnimationActionPart = class {
  static {
    __name(this, "AnimationActionPart");
  }
  _frames;
  constructor(xml) {
    this._frames = [];
    for (let frameXml of getXmlChildren(xml, "frame")) {
      this._frames.push(new AnimationFrame(frameXml));
      let repeats = getXmlIntAttribute(frameXml, "repeats");
      if (repeats > 1) for (; --repeats > 0;) this._frames.push(this._frames[this._frames.length - 1]);
    }
  }
  get frames() {
    return this._frames;
  }
};
