var ItemAddMessageParser = class {
  static {
    __name(this, "ItemAddMessageParser");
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
    return e ? ((this._item = ItemDataParser.parseItemData(e)), (this._item.ownerName = e.readString()), true) : false;
  }
};
