var FurnitureParticleSystemParticle = class {
  constructor(random = Math.random) {
    this.random = random;
  }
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
  init(x, y, z, vector3D, energy, timeStep, lifeTime, isEmitter = false, frameAssets = null, fade = false) {
    this._x = x;
    this._y = y;
    this._z = z;
    this._direction = new Vector3d(vector3D.x, vector3D.y, vector3D.z);
    this._direction.mul(energy);
    this._lastX = this._x - this._direction.x * timeStep;
    this._lastY = this._y - this._direction.y * timeStep;
    this._lastZ = this._z - this._direction.z * timeStep;
    this._age = 0;
    this._hasMoved = false;
    this._lifeTime = lifeTime;
    this._isEmitter = isEmitter;
    this._frameAssets = frameAssets;
    this._fade = fade;
    this._alphaMultiplier = 1;
    this._fadeTime = 0.5 + this.random() * 0.5;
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
  set x(x) {
    this._x = x;
  }
  get y() {
    return this._y;
  }
  set y(y) {
    this._y = y;
  }
  get z() {
    return this._z;
  }
  set z(z) {
    this._z = z;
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
  copy(furnitureParticleSystemParticle, scale) {
    this._x = furnitureParticleSystemParticle._x * scale;
    this._y = furnitureParticleSystemParticle._y * scale;
    this._z = furnitureParticleSystemParticle._z * scale;
    this._lastX = furnitureParticleSystemParticle._lastX * scale;
    this._lastY = furnitureParticleSystemParticle._lastY * scale;
    this._lastZ = furnitureParticleSystemParticle._lastZ * scale;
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
