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
  parse(wrapper) {
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) this._collectibleProductItems.push(new CollectiblesProductItem(wrapper));
    return true;
  }
};
