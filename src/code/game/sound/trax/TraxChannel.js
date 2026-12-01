var TraxChannel = class {
  constructor(e) {
    this._id = e;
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
  addChannelItem(e) {
    this._items.push(e);
  }
  getItem(e) {
    return this._items[e] ?? null;
  }
};
