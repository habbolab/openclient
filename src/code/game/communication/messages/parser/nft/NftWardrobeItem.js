var NftWardrobeItem = class {
  static {
    __name(this, "NftWardrobeItem");
  }
  _id;
  _gender;
  _figureString;
  _tokenId;
  _contractKey;
  constructor(e) {
    this._id = e.readString();
    this._figureString = e.readString();
    this._gender = e.readString();
    this._tokenId = e.readString();
    this._contractKey = e.readString();
  }
  get id() {
    return this._id;
  }
  get gender() {
    return this._gender;
  }
  get figureString() {
    return this._figureString;
  }
  get contractKey() {
    return this._contractKey;
  }
  get tokenId() {
    return this._tokenId;
  }
};
