var GetFaqCategoryMessageComposer = class {
  static {
    __name(this, "GetFaqCategoryMessageComposer");
  }
  _categoryId;
  constructor(e) {
    this._categoryId = e;
  }
  getMessageArray() {
    return [this._categoryId];
  }
  dispose() {}
};
