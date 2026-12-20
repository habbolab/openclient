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
    for (let r of getXmlChildren(xml, "avatarset")) {
      let avatarSet = new AvatarSet(r);
      this._avatarSets.set(getXmlAttribute(r, "id"), avatarSet);
    }
    for (let r of getXmlChildren(xml, "bodypart")) this._bodyParts.push(getXmlAttribute(r, "id"));
    let allBodyParts = this._bodyParts.slice();
    for (let r of this._avatarSets.values()) allBodyParts.push(...r.getBodyParts());
    this._allBodyParts = allBodyParts;
  }
  findAvatarSet(e) {
    if (e === this._id) return this;
    for (let childAvatarSet of this._avatarSets.values()) {
      let avatarSet = childAvatarSet.findAvatarSet(e);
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
