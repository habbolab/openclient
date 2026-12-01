var FurnitureParticleSystemParticle = class {
  static {
    __name(this, "FurnitureParticleSystemParticle");
  }
  _x = 0;
  _y = 0;
  _z = 0;
  _lastX = 0;
  _lastY = 0;
  _lastZ = 0;
  _hasMoved = false;
  _direction = null;
  _age = 0;
  _lifeTime = 0;
  _isEmitter = false;
  _fade = false;
  _fadeTime = 0;
  _alphaMultiplier = 1;
  _frameAssets = null;
  get fade() {
    return this._fade;
  }
  get alphaMultiplier() {
    return this._alphaMultiplier;
  }
  get direction() {
    return this._direction;
  }
  get age() {
    return this._age;
  }
  init(e, t, r, a, s, o, d, c = false, f = null, l = false) {
    this._x = e;
    this._y = t;
    this._z = r;
    this._direction = new Vector3d(a.x, a.y, a.z);
    this._direction.mul(s);
    this._lastX = this._x - this._direction.x * o;
    this._lastY = this._y - this._direction.y * o;
    this._lastZ = this._z - this._direction.z * o;
    this._age = 0;
    this._hasMoved = false;
    this._lifeTime = d;
    this._isEmitter = c;
    this._frameAssets = f;
    this._fade = l;
    this._alphaMultiplier = 1;
    this._fadeTime = 0.5 + Math.random() * 0.5;
  }
  update() {
    this._age++;
    if (this._age === this._lifeTime) {
      this.ignite();
    }
    if (this._fade && this._age / this._lifeTime > this._fadeTime) {
      this._alphaMultiplier = (this._lifeTime - this._age) / (this._lifeTime * (1 - this._fadeTime));
    }
  }
  getAsset() {
    return this._frameAssets != null && this._frameAssets.length > 0
      ? (this._frameAssets[this._age % this._frameAssets.length] ?? null)
      : null;
  }
  ignite() {}
  get isEmitter() {
    return this._isEmitter;
  }
  get isAlive() {
    return this._age <= this._lifeTime;
  }
  dispose() {
    this._direction = null;
    this._frameAssets = null;
  }
  get x() {
    return this._x;
  }
  set x(e) {
    this._x = e;
  }
  get y() {
    return this._y;
  }
  set y(e) {
    this._y = e;
  }
  get z() {
    return this._z;
  }
  set z(e) {
    this._z = e;
  }
  get lastX() {
    return this._lastX;
  }
  set lastX(e) {
    this._hasMoved = true;
    this._lastX = e;
  }
  get lastY() {
    return this._lastY;
  }
  set lastY(e) {
    this._hasMoved = true;
    this._lastY = e;
  }
  get lastZ() {
    return this._lastZ;
  }
  set lastZ(e) {
    this._hasMoved = true;
    this._lastZ = e;
  }
  get hasMoved() {
    return this._hasMoved;
  }
  toString() {
    return [this._x, this._y, this._z].toString();
  }
  copy(e, t) {
    this._x = e._x * t;
    this._y = e._y * t;
    this._z = e._z * t;
    this._lastX = e._lastX * t;
    this._lastY = e._lastY * t;
    this._lastZ = e._lastZ * t;
    this._hasMoved = e.hasMoved;
    this._direction = e._direction;
    this._age = e._age;
    this._lifeTime = e._lifeTime;
    this._isEmitter = e._isEmitter;
    this._fade = e._fade;
    this._fadeTime = e._fadeTime;
    this._alphaMultiplier = e._alphaMultiplier;
    this._frameAssets = e._frameAssets;
  }
};
