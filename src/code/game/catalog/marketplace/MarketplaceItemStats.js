var MarketplaceItemStats = class {
  static {
    __name(this, "MarketplaceItemStats");
  }
  _averagePrice = 0;
  _offerCount_ = 0;
  _historyLength = 0;
  _dayOffsets = [];
  _averagePrices = [];
  _soldAmounts = [];
  _furniTypeId = 0;
  _furniCategoryId = 0;
  _lowestCurrentPrice = 0;
  _suggestedPrice = 0;
  get averagePrice() {
    return this._averagePrice;
  }
  set averagePrice(e) {
    this._averagePrice = e;
  }
  get offerCount() {
    return this._offerCount_;
  }
  set offerCount(e) {
    this._offerCount_ = e;
  }
  get historyLength() {
    return this._historyLength;
  }
  set historyLength(e) {
    this._historyLength = e;
  }
  get dayOffsets() {
    return this._dayOffsets;
  }
  set dayOffsets(e) {
    this._dayOffsets = e.slice();
  }
  get averagePrices() {
    return this._averagePrices;
  }
  set averagePrices(e) {
    this._averagePrices = e.slice();
  }
  get soldAmounts() {
    return this._soldAmounts;
  }
  set soldAmounts(e) {
    this._soldAmounts = e.slice();
  }
  get furniTypeId() {
    return this._furniTypeId;
  }
  set furniTypeId(e) {
    this._furniTypeId = e;
  }
  get furniCategoryId() {
    return this._furniCategoryId;
  }
  set furniCategoryId(e) {
    this._furniCategoryId = e;
  }
  get lowestCurrentPrice() {
    return this._lowestCurrentPrice;
  }
  set lowestCurrentPrice(e) {
    this._lowestCurrentPrice = e;
  }
  get suggestedPrice() {
    return this._suggestedPrice;
  }
  set suggestedPrice(e) {
    this._suggestedPrice = e;
  }
};
