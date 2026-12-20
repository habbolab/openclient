var GetMarketplaceOffersMessageComposer = class {
  static {
    __name(this, "GetMarketplaceOffersMessageComposer");
  }
  _array = [];
  constructor(
    minPrice,
    maxPrice,
    searchString,
    sortOrder,
    combineUniques = true,
    marketplaceOfferSource = MarketplaceOfferSource.ALL,
  ) {
    this._array.push(minPrice);
    this._array.push(maxPrice);
    this._array.push(searchString);
    this._array.push(sortOrder);
    this._array.push(combineUniques);
    this._array.push(marketplaceOfferSource);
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
