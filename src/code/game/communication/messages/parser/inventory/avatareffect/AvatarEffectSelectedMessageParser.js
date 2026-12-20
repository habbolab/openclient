var AvatarEffectSelectedMessageParser = class {
  static {
    __name(this, "AvatarEffectSelectedMessageParser");
  }
  _type = 0;
  flush() {
    this._type = 0;
    return true;
  }
  parse(wrapper) {
    this._type = wrapper.readInteger();
    return true;
  }
  get type() {
    return this._type;
  }
};
