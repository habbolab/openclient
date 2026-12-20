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
  constructor(xml) {
    this._id = getXmlAttribute(xml, "id");
    for (let r of getXmlChildren(xml, "part")) {
      let animationActionPart = new AnimationActionPart(r);
      this._actionParts.set(getXmlAttribute(r, "set-type"), animationActionPart);
      this._frameCount = Math.max(this._frameCount, animationActionPart.frames.length);
    }
    let offsetsXml = getXmlChildren(xml, "offsets")[0];
    for (let r of getXmlChildren(offsetsXml, "frame")) {
      let xmlIntAttribute = getXmlIntAttribute(r, "id");
      this._frameCount = Math.max(this._frameCount, xmlIntAttribute);
      let habboMap = new HabboMap();
      this._bodyPartOffsets.add(xmlIntAttribute, habboMap);
      let directionsXml = getXmlChildren(r, "directions")[0];
      for (let directionXml of getXmlChildren(directionsXml, "direction")) {
        let xmlIntAttribute = getXmlIntAttribute(directionXml, "id");
        let habboMap2 = new HabboMap();
        habboMap.add(xmlIntAttribute, habboMap2);
        for (let bodyPartXml of getXmlChildren(directionXml, "bodypart")) {
          let xmlAttribute = getXmlAttribute(bodyPartXml, "id");
          let offsetX = bodyPartXml.hasAttribute("dx") ? getXmlIntAttribute(bodyPartXml, "dx") : 0;
          let offsetY = bodyPartXml.hasAttribute("dy") ? getXmlIntAttribute(bodyPartXml, "dy") : 0;
          habboMap2.add(xmlAttribute, new FlashPoint(offsetX, offsetY));
        }
      }
      this._frameIndexes.push(xmlIntAttribute);
      let repeats = getXmlIntAttribute(r, "repeats");
      if (repeats > 1) for (; --repeats > 0;) this._frameIndexes.push(xmlIntAttribute);
    }
  }
  getPart(setType) {
    return this._actionParts.get(setType) ?? null;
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
  getFrameBodyPartOffset(direction, frameNumber, bodyPartId) {
    if (this._frameIndexes.length === 0) return AnimationAction.DEFAULT_OFFSET;
    let frameIndex = frameNumber % this._frameIndexes.length;
    let frameId = this._frameIndexes[frameIndex];
    return (
      this._bodyPartOffsets.getValue(frameId)?.getValue(direction)?.getValue(bodyPartId) ??
      AnimationAction.DEFAULT_OFFSET
    );
  }
};
