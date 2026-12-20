var LocalizationDefinition = class {
  constructor(id, name, url) {
    this._name = name;
    this._url = url;
    let [languageCode = "", countryAndEncoding = ""] = id.split("_");
    let [countryCode = "", encoding = ""] = countryAndEncoding.split(".");
    this._languageCode = languageCode;
    this._countryCode = countryCode;
    this._encoding = encoding;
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
