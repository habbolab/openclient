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
  static create(type = -1, value = null) {
    JSONToken._token.type = type;
    JSONToken._token.value = value;
    return JSONToken._token;
  }
};
