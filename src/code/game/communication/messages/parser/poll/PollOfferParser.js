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
  parse(e) {
    this._id = e.readInteger();
    this._type = e.readString();
    this._headline = e.readString();
    this._summary = e.readString();
    return true;
  }
};
