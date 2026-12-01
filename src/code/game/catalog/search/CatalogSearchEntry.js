var CatalogSearchEntry = class {
  constructor(e, t, r) {
    this._furniData = e;
    this._searchTerms = t;
    this._productCode = r;
  }
  static {
    __name(this, "CatalogSearchEntry");
  }
  get furniData() {
    return this._furniData;
  }
  get searchTerms() {
    return this._searchTerms;
  }
  get productCode() {
    return this._productCode;
  }
};
