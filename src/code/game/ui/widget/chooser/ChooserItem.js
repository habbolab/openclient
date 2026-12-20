var ChooserItem = class {
  constructor(id, category, name, owner = null, type = Number.NaN) {
    this._id = id;
    this._category = category;
    this._name = name;
    this._owner = owner;
    this._type = type;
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
