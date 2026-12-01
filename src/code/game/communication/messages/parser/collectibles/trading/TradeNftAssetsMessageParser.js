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
  parse(e) {
    this._myItems = [];
    let t = e.readInteger();
    for (let r = 0; r < t; r++) this._myItems.push(new TradeNftItem(e));
    this._theirItems = [];
    t = e.readInteger();
    for (let r = 0; r < t; r++) this._theirItems.push(new TradeNftItem(e));
    return true;
  }
};
