var NavigatorCacheEntry = class {
  static {
    __name(this, "NavigatorCacheEntry");
  }
  _key;
  _payload;
  _createdAt;
  _expiresAt;
  constructor(key, payload, r, a) {
    this._key = key;
    this._payload = payload;
    this._createdAt = r;
    this._expiresAt = a;
  }
  hasExpired(e) {
    return e >= this._expiresAt;
  }
  get key() {
    return this._key;
  }
  get payload() {
    return this._payload;
  }
};
