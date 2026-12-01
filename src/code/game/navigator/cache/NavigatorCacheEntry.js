var NavigatorCacheEntry = class {
  static {
    __name(this, "NavigatorCacheEntry");
  }
  _key;
  _payload;
  _createdAt;
  _expiresAt;
  constructor(e, t, r, a) {
    this._key = e;
    this._payload = t;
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
