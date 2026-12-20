var MakeOfferMessageComposer = class {
  static {
    __name(this, "MakeOfferMessageComposer");
  }
  static OFFER_ITEM_TYPE_FLOOR = 1;
  static OFFER_ITEM_TYPE_WALL = 2;
  _array = [];
  constructor(price, itemType, itemRefs) {
    this._array.push(price);
    this._array.push(itemType);
    if (itemRefs == null) {
      this._array.push(0);
      return;
    }
    this._array.push(itemRefs.length);
    for (let itemRef of itemRefs) this._array.push(itemRef);
  }
  getMessageArray() {
    return this._array ?? [];
  }
  dispose() {
    this._array = null;
  }
  get disposed() {
    return false;
  }
};
