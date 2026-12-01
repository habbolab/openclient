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
  parse(e) {
    this._asGuide = e.readBoolean();
    this._helpRequestType = e.readInteger();
    this._helpRequestDescription = e.readString();
    this._roleSpecificWaitTime = e.readInteger();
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
