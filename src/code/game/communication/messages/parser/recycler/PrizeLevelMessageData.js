var PrizeLevelMessageData = class {
  static {
    __name(this, "PrizeLevelMessageData");
  }
  _prizeLevelId;
  _probabilityDenominator;
  _prizes;
  constructor(wrapper) {
    this._prizeLevelId = wrapper.readInteger();
    this._probabilityDenominator = wrapper.readInteger();
    this._prizes = [];
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) this._prizes.push(new PrizeMessageData(wrapper));
    this._prizes.sort((prizeA, prizeB) =>
      prizeA.productCode.localeCompare(prizeB.productCode, void 0, { sensitivity: "accent" }),
    );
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
