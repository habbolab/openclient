var AnimationData = class {
  static {
    __name(this, "AnimationData");
  }
  _actions = new Map();
  parse(e) {
    if (e == null) return false;
    for (let t of getXmlChildren(e, "action")) this._actions.set(getXmlAttribute(t, "id"), new AnimationAction(t));
    return true;
  }
  appendXML(e) {
    if (e == null) return false;
    for (let t of getXmlChildren(e, "action")) this._actions.set(getXmlAttribute(t, "id"), new AnimationAction(t));
    return true;
  }
  getAction(actionDefinition) {
    return this._actions.get(actionDefinition.id) ?? null;
  }
  getFrameCount(actionDefinition) {
    return this.getAction(actionDefinition)?.frameCount ?? 0;
  }
};
