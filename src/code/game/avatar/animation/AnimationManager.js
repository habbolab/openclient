var AnimationManager = class {
  static {
    __name(this, "AnimationManager");
  }
  _animations = new Map();
  constructor() {}
  registerAnimation(avatarStructure, xml) {
    let xmlAttribute = getXmlAttribute(xml, "name");
    this._animations.set(xmlAttribute, new AvatarAnimation(avatarStructure, xml));
    return true;
  }
  getAnimation(name) {
    return this._animations.get(name) ?? null;
  }
  getLayerData(animationName, frameIndex, layerId) {
    return this._animations.get(animationName)?.getLayerData(frameIndex, layerId) ?? null;
  }
  get animations() {
    return this._animations;
  }
};
