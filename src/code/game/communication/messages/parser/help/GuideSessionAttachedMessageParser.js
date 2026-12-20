var GuideSessionAttachedMessageParser = class {
  static {
    __name(this, "GuideSessionAttachedMessageParser");
  }
  _asGuide = false;
  _helpRequestType = 0;
  _helpRequestDescription = "";
  _roleSpecificWaitTime = 0;
  flush() {
    return true;
  }
  parse(wrapper) {
    this._asGuide = wrapper.readBoolean();
    this._helpRequestType = wrapper.readInteger();
    this._helpRequestDescription = wrapper.readString();
    this._roleSpecificWaitTime = wrapper.readInteger();
    return true;
  }
  get asGuide() {
    return this._asGuide;
  }
  get helpRequestType() {
    return this._helpRequestType;
  }
  get helpRequestDescription() {
    return this._helpRequestDescription;
  }
  get roleSpecificWaitTime() {
    return this._roleSpecificWaitTime;
  }
};
