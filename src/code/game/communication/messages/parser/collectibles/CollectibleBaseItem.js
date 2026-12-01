var CollectibleBaseItem = class {
  static {
    __name(this, "CollectibleBaseItem");
  }
  _productTypeId;
  _itemTypeId;
  _score;
  _petFigureString;
  _figureSetIds;
  _productCode;
  _rarity;
  constructor(e) {
    this._productTypeId = e.readShort();
    this._itemTypeId = e.readString();
    this._score = e.readInteger();
    this.readAdditionalParams(e);
    this._petFigureString = e.readString();
    this._figureSetIds = [];
    let t = e.readInteger();
    for (let r = 0; r < t; r++) this._figureSetIds.push(e.readInteger());
    this._productCode = e.readString();
    this._rarity = e.readString();
  }
  get productTypeId() {
    return this._productTypeId;
  }
  get itemTypeId() {
    return this._itemTypeId;
  }
  get score() {
    return this._score;
  }
  get petFigureString() {
    return this._petFigureString;
  }
  get figureSetIds() {
    return this._figureSetIds;
  }
  get productCode() {
    return this._productCode;
  }
  get rarity() {
    return this._rarity;
  }
  readAdditionalParams(e) {}
};
