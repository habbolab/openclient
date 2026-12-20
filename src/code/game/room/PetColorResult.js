var PetColorResult = class PetColorResult {
  static {
    __name(this, "PetColorResult");
  }
  static COLOR_TAGS = [
    "Null",
    "Black",
    "White",
    "Grey",
    "Red",
    "Orange",
    "Pink",
    "Green",
    "Lime",
    "Blue",
    "Light-Blue",
    "Dark-Blue",
    "Yellow",
    "Brown",
    "Dark-Brown",
    "Beige",
    "Cyan",
    "Purple",
    "Gold",
  ];
  _primaryColor;
  _secondaryColor;
  _breed;
  _tag;
  _id;
  _isMaster;
  _layerTags;
  constructor(e, t, breed, a, s, isMaster, layerTags) {
    this._primaryColor = e & 16777215;
    this._secondaryColor = t & 16777215;
    this._breed = breed;
    this._tag = a > -1 && a < PetColorResult.COLOR_TAGS.length ? PetColorResult.COLOR_TAGS[a] : "";
    this._id = s;
    this._isMaster = isMaster;
    this._layerTags = layerTags;
  }
  get primaryColor() {
    return this._primaryColor;
  }
  get secondaryColor() {
    return this._secondaryColor;
  }
  get breed() {
    return this._breed;
  }
  get tag() {
    return this._tag;
  }
  get id() {
    return this._id;
  }
  get isMaster() {
    return this._isMaster;
  }
  get layerTags() {
    return this._layerTags;
  }
};
