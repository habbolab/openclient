var AvatarSet = class AvatarSet {
  static {
    __name(this, "AvatarSet");
  }
  _id;
  _avatarSets = new Map();
  _bodyParts;
  _allBodyParts;
  _isMain;
  constructor(e) {
    this._id = getXmlAttribute(e, "id");
    this._isMain = getXmlBooleanAttribute(e, "main");
    this._bodyParts = [];
    for (let r of getXmlChildren(e, "avatarset")) {
      let avatarSet = new AvatarSet(r);
      this._avatarSets.set(getXmlAttribute(r, "id"), avatarSet);
    }
    for (let r of getXmlChildren(e, "bodypart")) this._bodyParts.push(getXmlAttribute(r, "id"));
    let t = this._bodyParts.slice();
    for (let r of this._avatarSets.values()) t.push(...r.getBodyParts());
    this._allBodyParts = t;
  }
  findAvatarSet(e) {
    if (e === this._id) return this;
    for (let t of this._avatarSets.values()) {
      let avatarSet = t.findAvatarSet(e);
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
    for (let e of this._avatarSets.values()) if (e.isMain) return true;
    return false;
  }
};
