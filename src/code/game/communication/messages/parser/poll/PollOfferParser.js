var PollOfferParser = class {
  static {
    __name(this, "PollOfferParser");
  }
  _id = -1;
  _type = "";
  _headline = "";
  _summary = "";
  get id() {
    return this._id;
  }
  get type() {
    return this._type;
  }
  get headline() {
    return this._headline;
  }
  get summary() {
    return this._summary;
  }
  flush() {
    this._id = -1;
    this._type = "";
    this._summary = "";
    return true;
  }
  parse(wrapper) {
    this._id = wrapper.readInteger();
    this._type = wrapper.readString();
    this._headline = wrapper.readString();
    this._summary = wrapper.readString();
    return true;
  }
};
