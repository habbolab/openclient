var PetReceivedMessageParser = class {
  static {
    __name(this, "PetReceivedMessageParser");
  }
  _boughtAsGift = false;
  _pet = null;
  flush() {
    return true;
  }
  parse(e) {
    this._boughtAsGift = e.readBoolean();
    this._pet = new PetData(e);
    return true;
  }
  get boughtAsGift() {
    return this._boughtAsGift;
  }
  get pet() {
    return this._pet;
  }
};
