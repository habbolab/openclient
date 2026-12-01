var HabbiconShopDataMessageParser = class {
  static {
    __name(this, "HabbiconShopDataMessageParser");
  }
  _collections = [];
  _collectionDataParser = new HabbiconShopCollectionDataParser();
  get collections() {
    return this._collections;
  }
  flush() {
    this._collections = [];
    return true;
  }
  parse(e) {
    this._collections = [];
    let t = e.readInteger();
    for (let r = 0; r < t; r++) this._collections.push(this._collectionDataParser.parse(e));
    return true;
  }
};
