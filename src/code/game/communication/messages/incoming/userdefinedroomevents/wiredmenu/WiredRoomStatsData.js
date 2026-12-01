var WiredRoomStatsData = class {
  static {
    __name(this, "WiredRoomStatsData");
  }
  _executionCost;
  _executionCostCap;
  _floorItemCap;
  _floorItemCount;
  _isHeavy;
  _maxPermanentFurniVariables;
  _maxPermanentGlobalVariables;
  _maxPermanentUserVariables;
  _permanentFurniVariables;
  _permanentGlobalVariables;
  _permanentUserVariables;
  _wallItemCap;
  _wallItemCount;
  constructor(e) {
    this._executionCost = e.readDouble();
    this._executionCostCap = e.readDouble();
    this._isHeavy = e.readBoolean();
    this._floorItemCount = e.readInteger();
    this._floorItemCap = e.readInteger();
    this._wallItemCount = e.readInteger();
    this._wallItemCap = e.readInteger();
    this._permanentFurniVariables = e.readInteger();
    this._maxPermanentFurniVariables = e.readInteger();
    this._permanentUserVariables = e.readInteger();
    this._maxPermanentUserVariables = e.readInteger();
    this._permanentGlobalVariables = e.readInteger();
    this._maxPermanentGlobalVariables = e.readInteger();
  }
  get executionCost() {
    return this._executionCost;
  }
  get executionCostCap() {
    return this._executionCostCap;
  }
  get isHeavy() {
    return this._isHeavy;
  }
  get floorItemCount() {
    return this._floorItemCount;
  }
  get floorItemCap() {
    return this._floorItemCap;
  }
  get wallItemCount() {
    return this._wallItemCount;
  }
  get wallItemCap() {
    return this._wallItemCap;
  }
  get permanentFurniVariables() {
    return this._permanentFurniVariables;
  }
  get maxPermanentFurniVariables() {
    return this._maxPermanentFurniVariables;
  }
  get permanentUserVariables() {
    return this._permanentUserVariables;
  }
  get maxPermanentUserVariables() {
    return this._maxPermanentUserVariables;
  }
  get permanentGlobalVariables() {
    return this._permanentGlobalVariables;
  }
  get maxPermanentGlobalVariables() {
    return this._maxPermanentGlobalVariables;
  }
};
