var SpriteDataContainer = class {
  static {
    __name(this, "SpriteDataContainer");
  }
  _animation;
  _id;
  _ink;
  _member;
  _hasDirections;
  _hasStaticY;
  _dx = [];
  _dy = [];
  _dz = [];
  constructor(animation, xml) {
    this._animation = animation;
    this._id = getXmlAttribute(xml, "id");
    this._ink = getXmlIntAttribute(xml, "ink");
    this._member = getXmlAttribute(xml, "member");
    this._hasStaticY = getXmlIntAttribute(xml, "staticY") !== 0;
    this._hasDirections = getXmlIntAttribute(xml, "directions") !== 0;
    for (let directionXml of getXmlChildren(xml, "direction")) {
      let xmlIntAttribute = getXmlIntAttribute(directionXml, "id");
      this._dx[xmlIntAttribute] = getXmlIntAttribute(directionXml, "dx");
      this._dy[xmlIntAttribute] = getXmlIntAttribute(directionXml, "dy");
      this._dz[xmlIntAttribute] = getXmlIntAttribute(directionXml, "dz");
    }
  }
  getDirectionOffsetX(e) {
    return this._dx[e] ?? 0;
  }
  getDirectionOffsetY(e) {
    return this._dy[e] ?? 0;
  }
  getDirectionOffsetZ(e) {
    return this._dz[e] ?? 0;
  }
  get animation() {
    return this._animation;
  }
  get id() {
    return this._id;
  }
  get ink() {
    return this._ink;
  }
  get member() {
    return this._member;
  }
  get hasDirections() {
    return this._hasDirections;
  }
  get hasStaticY() {
    return this._hasStaticY;
  }
};
