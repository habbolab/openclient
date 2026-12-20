var ItemAddMessageParser = class {
  static {
    __name(this, "ItemAddMessageParser");
  }
  _item = null;
  get data() {
    let item = this._item;
    if (item) {
      item.setReadOnly();
    }
    return item;
  }
  flush() {
    this._item = null;
    return true;
  }
  parse(wrapper) {
    return wrapper
      ? ((this._item = ItemDataParser.parseItemData(wrapper)), (this._item.ownerName = wrapper.readString()), true)
      : false;
  }
};
