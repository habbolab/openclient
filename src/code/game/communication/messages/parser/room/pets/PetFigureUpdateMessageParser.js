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
  parse(e) {
    this._roomIndex = e.readInteger();
    this._petId = e.readInteger();
    this._figureData = new InventoryPetFigureData(e);
    this._hasSaddle = e.readBoolean();
    this._isRiding = e.readBoolean();
    return true;
  }
};
