var _i09f2152ef9a641 = class {
  static {
    __name(this, "_i09f2152ef9a641");
  }
  avatars = [];
  _r33ce716757fc8c = 0;
  _r805c4bca2f0431 = 0;
  flush() {
    this.avatars = [];
    this._r33ce716757fc8c = 0;
    this._r805c4bca2f0431 = 0;
    return true;
  }
  parse(e) {
    let t = e.readInteger();
    if (t < 0) return false;
    for (let i = 0; i < t; i++) this.avatars.push(_if70efbd560ffdf(e));
    this._r33ce716757fc8c = e.readInteger();
    e.readInteger();
    this._r805c4bca2f0431 = e.bytesAvailable > 0 ? e.readInteger() : 0;
    return this._r33ce716757fc8c >= 0 && this._r805c4bca2f0431 >= 0;
  }
};
var _ifdf87493bf4291 = class {
  static {
    __name(this, "_ifdf87493bf4291");
  }
  avatar = null;
  requestId = null;
  flush() {
    this.avatar = null;
    this.requestId = null;
    return true;
  }
  parse(e) {
    this.avatar = _if70efbd560ffdf(e);
    this.requestId = e.bytesAvailable > 0 ? e.readInteger() : null;
    return true;
  }
};
var _ieaec79644260e9 = class {
  static {
    __name(this, "_ieaec79644260e9");
  }
  _result = null;
  get result() {
    return this._result;
  }
  flush() {
    this._result = null;
    return true;
  }
  parse(wrapper) {
    this._result = { requestId: wrapper.readInteger(), status: wrapper.readString(), value: wrapper.readString() };
    return true;
  }
};
var _if3939dd21d4486 = class {
  static {
    __name(this, "_if3939dd21d4486");
  }
  avatarId = "";
  available = false;
  flush() {
    this.avatarId = "";
    this.available = false;
    return true;
  }
  parse(wrapper) {
    this.avatarId = wrapper.readString();
    this.available = wrapper.readBoolean();
    return true;
  }
};
var _iddf74e3cf67129 = class extends CoreMessageEvent {
  static {
    __name(this, "_iddf74e3cf67129");
  }
  constructor(callback) {
    super(callback, _if3939dd21d4486);
  }
  getParser() {
    return this.parser;
  }
};
var _i5e384201aa1493 = class extends CoreMessageEvent {
  static {
    __name(this, "_i5e384201aa1493");
  }
  constructor(callback) {
    super(callback, _i09f2152ef9a641);
  }
  getParser() {
    return this.parser;
  }
};
var _i038c70d438bf9e = class extends CoreMessageEvent {
  static {
    __name(this, "_i038c70d438bf9e");
  }
  constructor(callback) {
    super(callback, _ifdf87493bf4291);
  }
  get requestId() {
    return this.parser instanceof _ifdf87493bf4291 ? this.parser.requestId : null;
  }
  get avatar() {
    return this.parser instanceof _ifdf87493bf4291 ? this.parser.avatar : null;
  }
};
var _i54b9df0c250b9e = class extends CoreMessageEvent {
  static {
    __name(this, "_i54b9df0c250b9e");
  }
  constructor(callback) {
    super(callback, _ieaec79644260e9);
  }
  get result() {
    return this.parser instanceof _ieaec79644260e9 ? this.parser.result : null;
  }
};
