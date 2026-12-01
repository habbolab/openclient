var PrizeLevelMessageData = class {
  static {
    __name(this, "PrizeLevelMessageData");
  }
  _prizeLevelId;
  _probabilityDenominator;
  _prizes;
  constructor(e) {
    this._prizeLevelId = e.readInteger();
    this._probabilityDenominator = e.readInteger();
    this._prizes = [];
    let t = e.readInteger();
    for (let r = 0; r < t; r++) this._prizes.push(new PrizeMessageData(e));
    this._prizes.sort((r, a) => r.productCode.localeCompare(a.productCode, void 0, { sensitivity: "accent" }));
  }
  get prizeLevelId() {
    return this._prizeLevelId;
  }
  get probabilityDenominator() {
    return this._probabilityDenominator;
  }
  get prizes() {
    return this._prizes;
  }
};
