var InterfaceStruct = class {
  static {
    __name(this, "InterfaceStruct");
  }
  _iid;
  _iis;
  _unknown;
  _references = 0;
  constructor(iid, unknown) {
    this._iid = iid;
    this._iis = getQualifiedClassName(iid);
    this._unknown = unknown;
  }
  get iid() {
    return this._iid;
  }
  get iis() {
    return this._iis ?? "";
  }
  get unknown() {
    return this._unknown;
  }
  get references() {
    return this._references;
  }
  get disposed() {
    return this._unknown == null;
  }
  dispose() {
    this._iid = null;
    this._iis = null;
    this._unknown = null;
    this._references = 0;
  }
  reserve() {
    this._references += 1;
    return this._references;
  }
  release() {
    if (this._references > 0) {
      this._references -= 1;
    }
    return this._references;
  }
};
