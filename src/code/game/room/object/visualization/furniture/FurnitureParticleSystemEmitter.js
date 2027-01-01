var FurnitureParticleSystemEmitter = class FurnitureParticleSystemEmitter extends FurnitureParticleSystemParticle {
  constructor(emitterName = "", roomObjectSpriteId = -1, random) {
    super(random);
    this._emitterName = emitterName;
    this._roomObjectSpriteId = roomObjectSpriteId;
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
    for (let particle of this._particles) particle.dispose();
    this._particles = [];
    super.dispose();
  }
  setup(
    maxNumberOfParticles,
    particlesPerFrame,
    force,
    emitterDirection,
    gravity,
    airFriction,
    explosionShape,
    energy,
    fuseTime,
    burstPulse,
  ) {
    this._maxNumberOfParticles = maxNumberOfParticles;
    this._particlesPerFrame = particlesPerFrame;
    this._force = force;
    this._emitterDirection = emitterDirection;
    normalize(this._emitterDirection);
    this._gravity = gravity;
    this._airFriction = airFriction;
    this._explosionShape = explosionShape;
    this._fuseTime = fuseTime;
    this._energy = energy;
    this._burstPulse = burstPulse;
    this.reset();
  }
  reset() {
    for (let particle of this._particles) particle.dispose();
    this._particles = [];
    this._emittedParticles = 0;
    this._hasIgnited = false;
    this.init(0, 0, 0, this._emitterDirection, this._force, this._timeStep, this._fuseTime, true);
  }
  copyStateFrom(furnitureParticleSystemEmitter, scaleRatio) {
    super.copy(furnitureParticleSystemEmitter, scaleRatio);
    this._force = furnitureParticleSystemEmitter._force;
    this._emitterDirection = furnitureParticleSystemEmitter._emitterDirection;
    this._gravity = furnitureParticleSystemEmitter._gravity;
    this._airFriction = furnitureParticleSystemEmitter._airFriction;
    this._explosionShape = furnitureParticleSystemEmitter._explosionShape;
    this._fuseTime = furnitureParticleSystemEmitter._fuseTime;
    this._energy = furnitureParticleSystemEmitter._energy;
    this._burstPulse = furnitureParticleSystemEmitter._burstPulse;
    this._timeStep = furnitureParticleSystemEmitter._timeStep;
    this._hasIgnited = furnitureParticleSystemEmitter._hasIgnited;
  }
  addParticleConfiguration(lifeTime, isEmitter, frames, fade) {
    this._particleConfigurations.push({ lifeTime, isEmitter, frames, fade });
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
      let previousX = this.x;
      let previousY = this.y;
      let previousZ = this.z;
      this.x = (2 - this._airFriction) * this.x - (1 - this._airFriction) * this.lastX;
      this.y =
        (2 - this._airFriction) * this.y -
        (1 - this._airFriction) * this.lastY +
        this._gravity * this._timeStep * this._timeStep;
      this.z = (2 - this._airFriction) * this.z - (1 - this._airFriction) * this.lastZ;
      this.lastX = previousX;
      this.lastY = previousY;
      this.lastZ = previousZ;
    }
    let deadParticles = [];
    for (let particle of this._particles) {
      particle.update();
      let previousX = particle.x;
      let previousY = particle.y;
      let previousZ = particle.z;
      particle.x = (2 - this._airFriction) * particle.x - (1 - this._airFriction) * particle.lastX;
      particle.y =
        (2 - this._airFriction) * particle.y -
        (1 - this._airFriction) * particle.lastY +
        this._gravity * this._timeStep * this._timeStep;
      particle.z = (2 - this._airFriction) * particle.z - (1 - this._airFriction) * particle.lastZ;
      particle.lastX = previousX;
      particle.lastY = previousY;
      particle.lastZ = previousZ;
      if (particle.y > 10 || !particle.isAlive) {
        deadParticles.push(particle);
      }
    }
    for (let particle of deadParticles) {
      let index = this._particles.indexOf(particle);
      if (index >= 0) {
        this._particles.splice(index, 1);
      }
      particle.dispose();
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
  releaseParticles(furnitureParticleSystemParticle, vector3D) {
    let direction = vector3D ?? new Vector3d();
    let randomParticleConfiguration = this.getRandomParticleConfiguration();
    for (let i = 0; i < this._particlesPerFrame; i++) {
      let vector3d = new Vector3d();
      switch (this._explosionShape) {
        case FurnitureParticleSystemEmitter.SHAPE_CONE:
          vector3d.x = this.randomBoolean(0.5) ? this.random() : -this.random();
          vector3d.y = -(this.random() + 1);
          vector3d.z = this.randomBoolean(0.5) ? this.random() : -this.random();
          break;
        case FurnitureParticleSystemEmitter.SHAPE_PLANE:
          vector3d.x = this.randomBoolean(0.5) ? this.random() : -this.random();
          vector3d.y = 0;
          vector3d.z = this.randomBoolean(0.5) ? this.random() : -this.random();
          break;
        case FurnitureParticleSystemEmitter.SHAPE_SPHERE:
        default:
          vector3d.x = this.randomBoolean(0.5) ? this.random() : -this.random();
          vector3d.y = this.randomBoolean(0.5) ? this.random() : -this.random();
          vector3d.z = this.randomBoolean(0.5) ? this.random() : -this.random();
          break;
      }
      normalize(vector3d);
      let particle = new FurnitureParticleSystemParticle(this.random);
      let lifeTime =
        randomParticleConfiguration != null
          ? Math.floor(this.random() * randomParticleConfiguration.lifeTime + 10)
          : Math.floor(this.random() * 20 + 10);
      let isEmitter = randomParticleConfiguration?.isEmitter ?? false;
      let frames = randomParticleConfiguration?.frames ?? [];
      let fade = randomParticleConfiguration?.fade ?? false;
      particle.init(
        furnitureParticleSystemParticle.x,
        furnitureParticleSystemParticle.y,
        furnitureParticleSystemParticle.z,
        vector3d,
        this._energy,
        this._timeStep,
        lifeTime,
        isEmitter,
        frames,
        fade,
      );
      this._particles.push(particle);
      this._emittedParticles++;
    }
  }
  getRandomParticleConfiguration() {
    if (this._particleConfigurations.length === 0) return null;
    let index = Math.floor(this.random() * this._particleConfigurations.length);
    return this._particleConfigurations[index] ?? null;
  }
  satisfyConstraints() {}
  accumulateForces() {}
  randomBoolean(probability) {
    return this.random() < probability;
  }
};
