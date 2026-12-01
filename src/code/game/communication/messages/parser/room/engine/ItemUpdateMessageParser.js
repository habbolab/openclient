var ItemUpdateMessageParser = class {
  static {
    __name(this, "ItemUpdateMessageParser");
  }
  _item = null;
  get data() {
    let e = this._item;
    if (e) {
      e.setReadOnly();
    }
    return e;
  }
  flush() {
    this._item = null;
    return true;
  }
  parse(e) {
    return e ? ((this._item = ItemDataParser.parseItemData(e)), true) : false;
  }
};
