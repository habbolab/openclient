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
  constructor(animation, t) {
    this._animation = animation;
    this._id = getXmlAttribute(t, "id");
    this._ink = getXmlIntAttribute(t, "ink");
    this._member = getXmlAttribute(t, "member");
    this._hasStaticY = getXmlIntAttribute(t, "staticY") !== 0;
    this._hasDirections = getXmlIntAttribute(t, "directions") !== 0;
    for (let r of getXmlChildren(t, "direction")) {
      let xmlIntAttribute = getXmlIntAttribute(r, "id");
      this._dx[xmlIntAttribute] = getXmlIntAttribute(r, "dx");
      this._dy[xmlIntAttribute] = getXmlIntAttribute(r, "dy");
      this._dz[xmlIntAttribute] = getXmlIntAttribute(r, "dz");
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
