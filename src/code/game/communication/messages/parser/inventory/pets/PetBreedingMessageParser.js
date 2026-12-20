var PetBreedingMessageParser = class {
  static {
    __name(this, "PetBreedingMessageParser");
  }
  static STATE_ACCEPT = 2;
  static STATE_CANCEL = 1;
  static STATE_REQUEST = 3;
  _state = 0;
  _ownPetId = 0;
  _otherPetId = 0;
  flush() {
    return true;
  }
  parse(wrapper) {
    this._state = wrapper.readInteger();
    this._ownPetId = wrapper.readInteger();
    this._otherPetId = wrapper.readInteger();
    return true;
  }
  get state() {
    return this._state;
  }
  get ownPetId() {
    return this._ownPetId;
  }
  get otherPetId() {
    return this._otherPetId;
  }
};
