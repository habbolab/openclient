var UserNftWardrobeMessageParser = class {
  static {
    __name(this, "UserNftWardrobeMessageParser");
  }
  _nftAvatars = [];
  flush() {
    this._nftAvatars = [];
    return true;
  }
  parse(e) {
    let t = e.readInteger();
    for (let r = 0; r < t; r++) this._nftAvatars.push(new NftWardrobeItem(e));
    return true;
  }
  get nftAvatars() {
    return this._nftAvatars;
  }
};
