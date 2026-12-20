var TradeNftAssetsMessageParser = class {
  static {
    __name(this, "TradeNftAssetsMessageParser");
  }
  _myItems = null;
  _theirItems = null;
  get myItems() {
    return this._myItems;
  }
  get theirItems() {
    return this._theirItems;
  }
  flush() {
    this._myItems = null;
    this._theirItems = null;
    return true;
  }
  parse(wrapper) {
    this._myItems = [];
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) this._myItems.push(new TradeNftItem(wrapper));
    this._theirItems = [];
    count = wrapper.readInteger();
    for (let i = 0; i < count; i++) this._theirItems.push(new TradeNftItem(wrapper));
    return true;
  }
};
