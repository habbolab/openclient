var FurnitureParticleSystemEmitter = class FurnitureParticleSystemEmitter extends FurnitureParticleSystemParticle {
  constructor(t = "", r = -1) {
    super();
    this._emitterName = t;
    this._roomObjectSpriteId = r;
  }
  static {
    __name(this, "FurnitureParticleSystemEmitter");
  }
  static SHAPE_CONE = "cone";
  static SHAPE_PLANE = "plane";
  static SHAPE_SPHERE = "sphere";
  _particleConfigurations = [];
  _particles = [];
  _force = 0;
  _emitterDirection = new Vector3d();
  _timeStep = 0.1;
  _gravity = 0;
  _airFriction = 0;
  _explosionShape = "";
  _maxNumberOfParticles = 0;
  _particlesPerFrame = 0;
  _emittedParticles = 0;
  _fuseTime = 10;
  _energy = 1;
  _hasIgnited = false;
  _burstPulse = 1;
  dispose() {
    for (let t of this._particles) t.dispose();
    this._particles = [];
    super.dispose();
  }
  setup(t, r, a, s, o, d, c, f, l, b) {
    this._maxNumberOfParticles = t;
    this._particlesPerFrame = r;
    this._force = a;
    this._emitterDirection = s;
    normalize(this._emitterDirection);
    this._gravity = o;
    this._airFriction = d;
    this._explosionShape = c;
    this._fuseTime = l;
    this._energy = f;
    this._burstPulse = b;
    this.reset();
  }
  reset() {
    for (let t of this._particles) t.dispose();
    this._particles = [];
    this._emittedParticles = 0;
    this._hasIgnited = false;
    this.init(0, 0, 0, this._emitterDirection, this._force, this._timeStep, this._fuseTime, true);
  }
  copyStateFrom(t, r) {
    super.copy(t, r);
    this._force = t._force;
    this._emitterDirection = t._emitterDirection;
    this._gravity = t._gravity;
    this._airFriction = t._airFriction;
    this._explosionShape = t._explosionShape;
    this._fuseTime = t._fuseTime;
    this._energy = t._energy;
    this._burstPulse = t._burstPulse;
    this._timeStep = t._timeStep;
    this._hasIgnited = t._hasIgnited;
  }
  addParticleConfiguration(t, r, a, s) {
    this._particleConfigurations.push({ lifeTime: t, isEmitter: r, frames: a, fade: s });
  }
  ignite() {
    this._hasIgnited = true;
    if (this._emittedParticles < this._maxNumberOfParticles && this.age > 1) {
      this.releaseParticles(this, this.direction ?? new Vector3d());
    }
  }
  update() {
    super.update();
    this.accumulateForces();
    this.verlet();
    this.satisfyConstraints();
    if (!this.isAlive && this._emittedParticles < this._maxNumberOfParticles && this.age % this._burstPulse === 0) {
      this.releaseParticles(this, this.direction ?? new Vector3d());
    }
  }
  verlet() {
    if (this.isAlive || this._emittedParticles < this._maxNumberOfParticles) {
      let r = this.x;
      let a = this.y;
      let s = this.z;
      this.x = (2 - this._airFriction) * this.x - (1 - this._airFriction) * this.lastX;
      this.y =
        (2 - this._airFriction) * this.y -
        (1 - this._airFriction) * this.lastY +
        this._gravity * this._timeStep * this._timeStep;
      this.z = (2 - this._airFriction) * this.z - (1 - this._airFriction) * this.lastZ;
      this.lastX = r;
      this.lastY = a;
      this.lastZ = s;
    }
    let t = [];
    for (let r of this._particles) {
      r.update();
      let a = r.x;
      let s = r.y;
      let o = r.z;
      r.x = (2 - this._airFriction) * r.x - (1 - this._airFriction) * r.lastX;
      r.y =
        (2 - this._airFriction) * r.y -
        (1 - this._airFriction) * r.lastY +
        this._gravity * this._timeStep * this._timeStep;
      r.z = (2 - this._airFriction) * r.z - (1 - this._airFriction) * r.lastZ;
      r.lastX = a;
      r.lastY = s;
      r.lastZ = o;
      if (r.y > 10 || !r.isAlive) {
        t.push(r);
      }
    }
    for (let r of t) {
      let a = this._particles.indexOf(r);
      if (a >= 0) {
        this._particles.splice(a, 1);
      }
      r.dispose();
    }
  }
  get particles() {
    return this._particles;
  }
  get hasIgnited() {
    return this._hasIgnited;
  }
  get roomObjectSpriteId() {
    return this._roomObjectSpriteId;
  }
  releaseParticles(t, r) {
    let a = r ?? new Vector3d();
    let s = this.getRandomParticleConfiguration();
    for (let o = 0; o < this._particlesPerFrame; o++) {
      let d = new Vector3d();
      switch (this._explosionShape) {
        case FurnitureParticleSystemEmitter.SHAPE_CONE:
          d.x = this.randomBoolean(0.5) ? Math.random() : -Math.random();
          d.y = -(Math.random() + 1);
          d.z = this.randomBoolean(0.5) ? Math.random() : -Math.random();
          break;
        case FurnitureParticleSystemEmitter.SHAPE_PLANE:
          d.x = this.randomBoolean(0.5) ? Math.random() : -Math.random();
          d.y = 0;
          d.z = this.randomBoolean(0.5) ? Math.random() : -Math.random();
          break;
        case FurnitureParticleSystemEmitter.SHAPE_SPHERE:
        default:
          d.x = this.randomBoolean(0.5) ? Math.random() : -Math.random();
          d.y = this.randomBoolean(0.5) ? Math.random() : -Math.random();
          d.z = this.randomBoolean(0.5) ? Math.random() : -Math.random();
          break;
      }
      normalize(d);
      let c = new FurnitureParticleSystemParticle();
      let f = s != null ? Math.floor(Math.random() * s.lifeTime + 10) : Math.floor(Math.random() * 20 + 10);
      let l = s?.isEmitter ?? false;
      let b = s?.frames ?? [];
      let _ = s?.fade ?? false;
      c.init(t.x, t.y, t.z, d, this._energy, this._timeStep, f, l, b, _);
      this._particles.push(c);
      this._emittedParticles++;
    }
  }
  getRandomParticleConfiguration() {
    if (this._particleConfigurations.length === 0) return null;
    let t = Math.floor(Math.random() * this._particleConfigurations.length);
    return this._particleConfigurations[t] ?? null;
  }
  satisfyConstraints() {}
  accumulateForces() {}
  randomBoolean(t) {
    return Math.random() < t;
  }
};
