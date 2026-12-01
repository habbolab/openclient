var JSONToken = class JSONToken {
  static {
    __name(this, "JSONToken");
  }
  type;
  value;
  static _token = new JSONToken();
  constructor(e = -1, t = null) {
    this.type = e;
    this.value = t;
  }
  static create(e = -1, t = null) {
    JSONToken._token.type = e;
    JSONToken._token.value = t;
    return JSONToken._token;
  }
};
