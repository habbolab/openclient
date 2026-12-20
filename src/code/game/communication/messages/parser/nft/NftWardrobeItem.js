var NftWardrobeItem = class {
  static {
    __name(this, "NftWardrobeItem");
  }
  _id;
  _gender;
  _figureString;
  _tokenId;
  _contractKey;
  constructor(wrapper) {
    this._id = wrapper.readString();
    this._figureString = wrapper.readString();
    this._gender = wrapper.readString();
    this._tokenId = wrapper.readString();
    this._contractKey = wrapper.readString();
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
