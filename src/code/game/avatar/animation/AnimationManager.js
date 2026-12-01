var AnimationManager = class {
  static {
    __name(this, "AnimationManager");
  }
  _animations = new Map();
  constructor() {}
  registerAnimation(e, t) {
    let r = getXmlAttribute(t, "name");
    this._animations.set(r, new AvatarAnimation(e, t));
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
