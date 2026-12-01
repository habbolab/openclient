var ChooserItem = class {
  constructor(e, t, r, a = null, s = Number.NaN) {
    this._id = e;
    this._category = t;
    this._name = r;
    this._owner = a;
    this._type = s;
    this._lowerCaseName = this._name.toLowerCase();
  }
  static {
    __name(this, "ChooserItem");
  }
  _lowerCaseName;
  get id() {
    return this._id;
  }
  get category() {
    return this._category;
  }
  get name() {
    return this._name;
  }
  get type() {
    return this._type;
  }
  get owner() {
    return FurniId.isBuilderClubId(this._id)
      ? "Builders Club"
      : FurniId.isTempId(this._id)
        ? "Temp (Wired)"
        : this._owner;
  }
  get lowerCaseName() {
    return this._lowerCaseName;
  }
};
