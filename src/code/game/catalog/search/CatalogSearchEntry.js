var CatalogSearchEntry = class {
  constructor(furniData, searchTerms, productCode, alphaNumericName) {
    this._furniData = furniData;
    this._searchTerms = searchTerms;
    this._productCode = productCode;
    this._alphaNumericName = alphaNumericName;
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
