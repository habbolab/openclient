var AnimationManager = class {
  static {
    __name(this, "AnimationManager");
  }
  _animations = new Map();
  constructor() {}
  registerAnimation(avatarStructure, t) {
    let xmlAttribute = getXmlAttribute(t, "name");
    this._animations.set(xmlAttribute, new AvatarAnimation(avatarStructure, t));
    return true;
  }
  getAnimation(e) {
    return this._animations.get(e) ?? null;
  }
  getLayerData(e, t, r) {
    return this._animations.get(e)?.getLayerData(t, r) ?? null;
  }
  get animations() {
    return this._animations;
  }
};
