var PetFigureUpdateMessageParser = class {
  static {
    __name(this, "PetFigureUpdateMessageParser");
  }
  _roomIndex = 0;
  _petId = 0;
  _figureData = null;
  _hasSaddle = false;
  _isRiding = false;
  get roomIndex() {
    return this._roomIndex;
  }
  get petId() {
    return this._petId;
  }
  get figureData() {
    return this._figureData;
  }
  get hasSaddle() {
    return this._hasSaddle;
  }
  get isRiding() {
    return this._isRiding;
  }
  flush() {
    return true;
  }
  parse(wrapper) {
    this._roomIndex = wrapper.readInteger();
    this._petId = wrapper.readInteger();
    this._figureData = new InventoryPetFigureData(wrapper);
    this._hasSaddle = wrapper.readBoolean();
    this._isRiding = wrapper.readBoolean();
    return true;
  }
};
