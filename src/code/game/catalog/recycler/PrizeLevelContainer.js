var PrizeLevelContainer = class {
  static {
    __name(this, "PrizeLevelContainer");
  }
  _prizeLevelId;
  _prizes;
  _probabilityDenominator;
  constructor(e, t) {
    this._prizeLevelId = e.prizeLevelId;
    this._probabilityDenominator = e.probabilityDenominator;
    this._prizes = [];
    for (let r of e.prizes) {
      let a;
      if (r.isDeal) a = new DealPrizeContainer(r.subProducts, this._prizeLevelId, t);
      else {
        let s = t?.getFurnitureData(r.productItemTypeId, r.productItemType) ?? null;
        a = new PrizeContainer(r.productItemType, r.productItemTypeId, s, this._prizeLevelId, t);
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
