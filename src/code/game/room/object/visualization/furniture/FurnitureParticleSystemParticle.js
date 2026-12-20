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
  init(e, t, r, vector3D, s, o, lifeTime, isEmitter = false, frameAssets = null, fade = false) {
    this._x = e;
    this._y = t;
    this._z = r;
    this._direction = new Vector3d(vector3D.x, vector3D.y, vector3D.z);
    this._direction.mul(s);
    this._lastX = this._x - this._direction.x * o;
    this._lastY = this._y - this._direction.y * o;
    this._lastZ = this._z - this._direction.z * o;
    this._age = 0;
    this._hasMoved = false;
    this._lifeTime = lifeTime;
    this._isEmitter = isEmitter;
    this._frameAssets = frameAssets;
    this._fade = fade;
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
  set lastX(lastX) {
    this._hasMoved = true;
    this._lastX = lastX;
  }
  get lastY() {
    return this._lastY;
  }
  set lastY(lastY) {
    this._hasMoved = true;
    this._lastY = lastY;
  }
  get lastZ() {
    return this._lastZ;
  }
  set lastZ(lastZ) {
    this._hasMoved = true;
    this._lastZ = lastZ;
  }
  get hasMoved() {
    return this._hasMoved;
  }
  toString() {
    return [this._x, this._y, this._z].toString();
  }
  copy(furnitureParticleSystemParticle, t) {
    this._x = furnitureParticleSystemParticle._x * t;
    this._y = furnitureParticleSystemParticle._y * t;
    this._z = furnitureParticleSystemParticle._z * t;
    this._lastX = furnitureParticleSystemParticle._lastX * t;
    this._lastY = furnitureParticleSystemParticle._lastY * t;
    this._lastZ = furnitureParticleSystemParticle._lastZ * t;
    this._hasMoved = furnitureParticleSystemParticle.hasMoved;
    this._direction = furnitureParticleSystemParticle._direction;
    this._age = furnitureParticleSystemParticle._age;
    this._lifeTime = furnitureParticleSystemParticle._lifeTime;
    this._isEmitter = furnitureParticleSystemParticle._isEmitter;
    this._fade = furnitureParticleSystemParticle._fade;
    this._fadeTime = furnitureParticleSystemParticle._fadeTime;
    this._alphaMultiplier = furnitureParticleSystemParticle._alphaMultiplier;
    this._frameAssets = furnitureParticleSystemParticle._frameAssets;
  }
};
