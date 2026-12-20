var NavigatorCacheEntry = class {
  static {
    __name(this, "NavigatorCacheEntry");
  }
  _key;
  _payload;
  _createdAt;
  _expiresAt;
  constructor(key, payload, createdAt, expiresAt) {
    this._key = key;
    this._payload = payload;
    this._createdAt = createdAt;
    this._expiresAt = expiresAt;
  }
  hasExpired(currentTime) {
    return currentTime >= this._expiresAt;
  }
  get key() {
    return this._key;
  }
  get payload() {
    return this._payload;
  }
};
