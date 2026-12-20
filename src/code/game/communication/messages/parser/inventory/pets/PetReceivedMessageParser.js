var PetReceivedMessageParser = class {
  static {
    __name(this, "PetReceivedMessageParser");
  }
  _boughtAsGift = false;
  _pet = null;
  flush() {
    return true;
  }
  parse(wrapper) {
    this._boughtAsGift = wrapper.readBoolean();
    this._pet = new PetData(wrapper);
    return true;
  }
  get boughtAsGift() {
    return this._boughtAsGift;
  }
  get pet() {
    return this._pet;
  }
};
