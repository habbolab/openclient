var CollectableMintableItemTypesMessageEventParser = class {
  static {
    __name(this, "CollectableMintableItemTypesMessageEventParser");
  }
  _collectibleProductItems = [];
  get collectibleProductItems() {
    return this._collectibleProductItems;
  }
  flush() {
    this._collectibleProductItems = [];
    return false;
  }
  hasData() {
    return this._collectibleProductItems.length > 0;
  }
  parse(e) {
    let t = e.readInteger();
    for (let r = 0; r < t; r++) this._collectibleProductItems.push(new CollectiblesProductItem(e));
    return true;
  }
};
