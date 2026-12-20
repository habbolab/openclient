var UserNftWardrobeMessageParser = class {
  static {
    __name(this, "UserNftWardrobeMessageParser");
  }
  _nftAvatars = [];
  flush() {
    this._nftAvatars = [];
    return true;
  }
  parse(wrapper) {
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) this._nftAvatars.push(new NftWardrobeItem(wrapper));
    return true;
  }
  get nftAvatars() {
    return this._nftAvatars;
  }
};
