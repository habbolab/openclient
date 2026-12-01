var MarketplaceConfigurationParser = class {
  static {
    __name(this, "MarketplaceConfigurationParser");
  }
  _isEnabled = false;
  _commission = 0;
  _tokenBatchPrice = 0;
  _tokenBatchSize = 0;
  _offerMaxPrice = 0;
  _offerMinPrice = 0;
  _expirationHours = 0;
  _averagePricePeriod = 0;
  _sellingFeePercentage = 0;
  _revenueLimit = 0;
  _halfTaxLimit = 0;
  _nftEnabled = false;
  _nftOfferMinPrice = 0;
  _nftOfferMaxPrice = 0;
  _nftExpirationMinutes = 0;
  _nftAveragePricePeriod = 0;
  _nftSellingFeePercentage = 0;
  _nftHalfTaxLimit = 0;
  get isEnabled() {
    return this._isEnabled;
  }
  get commission() {
    return this._commission;
  }
  get tokenBatchPrice() {
    return this._tokenBatchPrice;
  }
  get tokenBatchSize() {
    return this._tokenBatchSize;
  }
  get offerMinPrice() {
    return this._offerMinPrice;
  }
  get offerMaxPrice() {
    return this._offerMaxPrice;
  }
  get expirationHours() {
    return this._expirationHours;
  }
  get averagePricePeriod() {
    return this._averagePricePeriod;
  }
  get tokensBatchSize() {
    return this._tokenBatchSize;
  }
  get sellingFeePercentage() {
    return this._sellingFeePercentage;
  }
  get revenueLimit() {
    return this._revenueLimit;
  }
  get halfTaxLimit() {
    return this._halfTaxLimit;
  }
  get nftEnabled() {
    return this._nftEnabled;
  }
  get nftOfferMinPrice() {
    return this._nftOfferMinPrice;
  }
  get nftOfferMaxPrice() {
    return this._nftOfferMaxPrice;
  }
  get nftExpirationMinutes() {
    return this._nftExpirationMinutes;
  }
  get nftAveragePricePeriod() {
    return this._nftAveragePricePeriod;
  }
  get nftSellingFeePercentage() {
    return this._nftSellingFeePercentage;
  }
  get nftHalfTaxLimit() {
    return this._nftHalfTaxLimit;
  }
  flush() {
    return true;
  }
  parse(e) {
    this._isEnabled = e.readBoolean();
    this._commission = e.readInteger();
    this._tokenBatchPrice = e.readInteger();
    this._tokenBatchSize = e.readInteger();
    this._offerMinPrice = e.readInteger();
    this._offerMaxPrice = e.readInteger();
    this._expirationHours = e.readInteger();
    this._averagePricePeriod = e.readInteger();
    this._sellingFeePercentage = e.readInteger();
    this._revenueLimit = e.readInteger();
    this._halfTaxLimit = e.readInteger();
    this._nftEnabled = false;
    this._nftOfferMinPrice = 0;
    this._nftOfferMaxPrice = 0;
    this._nftExpirationMinutes = 0;
    this._nftAveragePricePeriod = 0;
    this._nftSellingFeePercentage = 0;
    this._nftHalfTaxLimit = 0;
    if (e.bytesAvailable > 0) {
      this._nftEnabled = e.readBoolean();
      this._nftOfferMinPrice = e.readInteger();
      this._nftOfferMaxPrice = e.readInteger();
      this._nftExpirationMinutes = e.readInteger();
      this._nftAveragePricePeriod = e.readInteger();
      this._nftSellingFeePercentage = e.readInteger();
      this._nftHalfTaxLimit = e.readInteger();
    }
    return true;
  }
};
