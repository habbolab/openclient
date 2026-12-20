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
  constructor(wrapper) {
    this._productTypeId = wrapper.readShort();
    this._itemTypeId = wrapper.readString();
    this._score = wrapper.readInteger();
    this.readAdditionalParams(wrapper);
    this._petFigureString = wrapper.readString();
    this._figureSetIds = [];
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) this._figureSetIds.push(wrapper.readInteger());
    this._productCode = wrapper.readString();
    this._rarity = wrapper.readString();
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
  readAdditionalParams(wrapper) {}
};
