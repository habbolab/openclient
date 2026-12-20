var AvatarEffectAddedMessageParser = class {
  static {
    __name(this, "AvatarEffectAddedMessageParser");
  }
  _type = 0;
  _subType = 0;
  _duration = 0;
  _permanent = false;
  flush() {
    this._type = 0;
    this._subType = 0;
    this._duration = 0;
    return true;
  }
  parse(wrapper) {
    this._type = wrapper.readInteger();
    this._subType = wrapper.readInteger();
    this._duration = wrapper.readInteger();
    this._permanent = wrapper.readBoolean();
    return true;
  }
  get type() {
    return this._type;
  }
  get subType() {
    return this._subType;
  }
  get duration() {
    return this._duration;
  }
  get isPermanent() {
    return this._permanent;
  }
};
