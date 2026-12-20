var TraxChannel = class {
  constructor(id) {
    this._id = id;
  }
  static {
    __name(this, "TraxChannel");
  }
  _items = [];
  get id() {
    return this._id;
  }
  get itemCount() {
    return this._items.length;
  }
  addChannelItem(traxChannelItem) {
    this._items.push(traxChannelItem);
  }
  getItem(index) {
    return this._items[index] ?? null;
  }
};
