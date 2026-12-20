var PrizeLevelContainer = class {
  static {
    __name(this, "PrizeLevelContainer");
  }
  _prizeLevelId;
  _prizes;
  _probabilityDenominator;
  constructor(prizeLevelMessageData, catalog) {
    this._prizeLevelId = prizeLevelMessageData.prizeLevelId;
    this._probabilityDenominator = prizeLevelMessageData.probabilityDenominator;
    this._prizes = [];
    for (let prizeData of prizeLevelMessageData.prizes) {
      let prizeContainer;
      if (prizeData.isDeal) prizeContainer = new DealPrizeContainer(prizeData.subProducts, this._prizeLevelId, catalog);
      else {
        let furnitureData = catalog?.getFurnitureData(prizeData.productItemTypeId, prizeData.productItemType) ?? null;
        prizeContainer = new PrizeContainer(
          prizeData.productItemType,
          prizeData.productItemTypeId,
          furnitureData,
          this._prizeLevelId,
          catalog,
        );
      }
      this._prizes.push(prizeContainer);
    }
  }
  get prizeLevelId() {
    return this._prizeLevelId;
  }
  get prizes() {
    return this._prizes;
  }
  get probabilityDenominator() {
    return this._probabilityDenominator;
  }
};
