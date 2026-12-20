var OfferRewardDeliveredMessageParser = class {
  static {
    __name(this, "OfferRewardDeliveredMessageParser");
  }
  _contentType = null;
  _classId = 0;
  _name = null;
  _description = null;
  get contentType() {
    return this._contentType;
  }
  get classId() {
    return this._classId;
  }
  get name() {
    return this._name;
  }
  get description() {
    return this._description;
  }
  flush() {
    this._contentType = null;
    this._classId = 0;
    this._name = null;
    this._description = null;
    return true;
  }
  parse(wrapper) {
    this._contentType = wrapper.readString();
    this._classId = wrapper.readInteger();
    this._name = wrapper.readString();
    this._description = wrapper.readString();
    return true;
  }
};
