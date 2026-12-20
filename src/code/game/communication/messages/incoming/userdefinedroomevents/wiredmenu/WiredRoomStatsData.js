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
  constructor(wrapper) {
    this._executionCost = wrapper.readDouble();
    this._executionCostCap = wrapper.readDouble();
    this._isHeavy = wrapper.readBoolean();
    this._floorItemCount = wrapper.readInteger();
    this._floorItemCap = wrapper.readInteger();
    this._wallItemCount = wrapper.readInteger();
    this._wallItemCap = wrapper.readInteger();
    this._permanentFurniVariables = wrapper.readInteger();
    this._maxPermanentFurniVariables = wrapper.readInteger();
    this._permanentUserVariables = wrapper.readInteger();
    this._maxPermanentUserVariables = wrapper.readInteger();
    this._permanentGlobalVariables = wrapper.readInteger();
    this._maxPermanentGlobalVariables = wrapper.readInteger();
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
