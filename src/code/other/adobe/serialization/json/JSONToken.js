var JSONToken = class JSONToken {
  static {
    __name(this, "JSONToken");
  }
  type;
  value;
  static _token = new JSONToken();
  constructor(type = -1, value = null) {
    this.type = type;
    this.value = value;
  }
  static create(e = -1, t = null) {
    JSONToken._token.type = e;
    JSONToken._token.value = t;
    return JSONToken._token;
  }
};
