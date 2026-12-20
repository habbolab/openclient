var LocalizationDefinition = class {
  constructor(e, name, url) {
    this._name = name;
    this._url = url;
    let [a = "", s = ""] = e.split("_");
    let [o = "", d = ""] = s.split(".");
    this._languageCode = a;
    this._countryCode = o;
    this._encoding = d;
  }
  static {
    __name(this, "LocalizationDefinition");
  }
  _languageCode;
  _countryCode;
  _encoding;
  get id() {
    return `${this._languageCode}_${this._countryCode}.${this._encoding}`;
  }
  get languageCode() {
    return this._languageCode;
  }
  get countryCode() {
    return this._countryCode;
  }
  get encoding() {
    return this._encoding;
  }
  get name() {
    return this._name;
  }
  get url() {
    return this._url;
  }
};
