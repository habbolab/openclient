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
  parse(e) {
    this._nftCollections = [];
    let t = e.readInteger();
    for (let r = 0; r < t; r++) this._nftCollections.push(new NftCollection(e));
    return true;
  }
};
