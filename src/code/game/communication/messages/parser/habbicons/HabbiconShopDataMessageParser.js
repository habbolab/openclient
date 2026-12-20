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
  parse(wrapper) {
    this._collections = [];
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) this._collections.push(this._collectionDataParser.parse(wrapper));
    return true;
  }
};
