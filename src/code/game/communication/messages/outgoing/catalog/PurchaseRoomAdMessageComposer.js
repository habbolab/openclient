var PurchaseRoomAdMessageComposer = class {
  static {
    __name(this, "PurchaseRoomAdMessageComposer");
  }
  _data = [];
  constructor(pageId, offerId, flatId, name, extended, description, categoryId) {
    this._data.push(pageId);
    this._data.push(offerId);
    this._data.push(flatId);
    this._data.push(name);
    this._data.push(extended);
    this._data.push(description);
    this._data.push(categoryId);
  }
  getMessageArray() {
    return this._data;
  }
  dispose() {}
};
