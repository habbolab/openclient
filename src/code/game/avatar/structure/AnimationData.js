var AnimationData = class {
  static {
    __name(this, "AnimationData");
  }
  _actions = new Map();
  parse(xml) {
    if (xml == null) return false;
    for (let actionXml of getXmlChildren(xml, "action"))
      this._actions.set(getXmlAttribute(actionXml, "id"), new AnimationAction(actionXml));
    return true;
  }
  appendXML(xml) {
    if (xml == null) return false;
    for (let actionXml of getXmlChildren(xml, "action"))
      this._actions.set(getXmlAttribute(actionXml, "id"), new AnimationAction(actionXml));
    return true;
  }
  getAction(actionDefinition) {
    return this._actions.get(actionDefinition.id) ?? null;
  }
  getFrameCount(actionDefinition) {
    return this.getAction(actionDefinition)?.frameCount ?? 0;
  }
};
