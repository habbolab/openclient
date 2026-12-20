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
    for (let r of prizeLevelMessageData.prizes) {
      let a;
      if (r.isDeal) a = new DealPrizeContainer(r.subProducts, this._prizeLevelId, catalog);
      else {
        let furnitureData = catalog?.getFurnitureData(r.productItemTypeId, r.productItemType) ?? null;
        a = new PrizeContainer(r.productItemType, r.productItemTypeId, furnitureData, this._prizeLevelId, catalog);
      }
      this._prizes.push(a);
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
