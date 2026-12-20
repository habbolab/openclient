var NftCollectionsMessageEventParser = class {
  static {
    __name(this, "NftCollectionsMessageEventParser");
  }
  _nftCollections = [];
  get nftCollections() {
    return this._nftCollections;
  }
  flush() {
    this._nftCollections = [];
    return true;
  }
  parse(wrapper) {
    this._nftCollections = [];
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) this._nftCollections.push(new NftCollection(wrapper));
    return true;
  }
};
