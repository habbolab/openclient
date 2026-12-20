var GetFaqCategoryMessageComposer = class {
  static {
    __name(this, "GetFaqCategoryMessageComposer");
  }
  _categoryId;
  constructor(categoryId) {
    this._categoryId = categoryId;
  }
  getMessageArray() {
    return [this._categoryId];
  }
  dispose() {}
};
