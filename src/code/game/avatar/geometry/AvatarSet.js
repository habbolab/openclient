var AvatarSet = class AvatarSet {
  static {
    __name(this, "AvatarSet");
  }
  _id;
  _avatarSets = new Map();
  _bodyParts;
  _allBodyParts;
  _isMain;
  constructor(xml) {
    this._id = getXmlAttribute(xml, "id");
    this._isMain = getXmlBooleanAttribute(xml, "main");
    this._bodyParts = [];
    for (let avatarSetXml of getXmlChildren(xml, "avatarset")) {
      let avatarSet = new AvatarSet(avatarSetXml);
      this._avatarSets.set(getXmlAttribute(avatarSetXml, "id"), avatarSet);
    }
    for (let bodyPartXml of getXmlChildren(xml, "bodypart")) this._bodyParts.push(getXmlAttribute(bodyPartXml, "id"));
    let allBodyParts = this._bodyParts.slice();
    for (let childAvatarSet of this._avatarSets.values()) allBodyParts.push(...childAvatarSet.getBodyParts());
    this._allBodyParts = allBodyParts;
  }
  findAvatarSet(avatarSetId) {
    if (avatarSetId === this._id) return this;
    for (let childAvatarSet of this._avatarSets.values()) {
      let avatarSet = childAvatarSet.findAvatarSet(avatarSetId);
      if (avatarSet != null) return avatarSet;
    }
    return null;
  }
  getBodyParts() {
    return this._allBodyParts.slice();
  }
  get id() {
    return this._id;
  }
  get isMain() {
    if (this._isMain) return true;
    for (let childAvatarSet of this._avatarSets.values()) if (childAvatarSet.isMain) return true;
    return false;
  }
};
