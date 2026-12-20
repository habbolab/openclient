var FurnitureFireworksVisualization = class extends AnimatedFurnitureVisualization {
  static {
    __name(this, "FurnitureFireworksVisualization");
  }
  _particleSystems = new Map();
  _currentParticleSystem = null;
  dispose() {
    super.dispose();
    this._currentParticleSystem = null;
    for (let e of this._particleSystems.values()) e.dispose();
    this._particleSystems.clear();
  }
  updateObject(e, t) {
    if (!super.updateObject(e, t)) return false;
    if (this._particleSystems.size === 0) {
      this.readDefinition();
      if (this._particleSystems.size > 0) {
        this._currentParticleSystem = this._particleSystems.get(e) ?? null;
      }
    } else {
      let r = this._particleSystems.get(e) ?? null;
      if (r !== this._currentParticleSystem) {
        r?.copyStateFrom(this._currentParticleSystem);
        this._currentParticleSystem?.reset();
        this._currentParticleSystem = r;
      }
    }
    return true;
  }
  updateSprites(e, t, r) {
    super.updateSprites(e, t, r);
    this._currentParticleSystem?.updateSprites();
  }
  updateAnimation(e) {
    this._currentParticleSystem?.updateAnimation();
    return super.updateAnimation(e);
  }
  setAnimation(e) {
    this._currentParticleSystem?.setAnimation(e);
    super.setAnimation(e);
  }
  getSpriteYOffset(e, t, r) {
    return this._currentParticleSystem?.controlsSprite(r)
      ? this._currentParticleSystem.getSpriteYOffset(e, t, r)
      : super.getSpriteYOffset(e, t, r);
  }
  readDefinition() {
    let string = this.object?.getModel()?.getString(RoomObjectVariableEnum.FURNITURE_FIREWORKS_DATA) ?? "";
    if (string.length === 0) return false;
    let t = xmlFactory(string);
    for (let r of t.child("particlesystem").toArray()) {
      let a = r;
      let s = String(a.attribute("size"));
      if (s.length === 0) continue;
      let o = Number.parseInt(s, 10);
      let furnitureParticleSystem = new FurnitureParticleSystem(this);
      furnitureParticleSystem.parseData(a);
      this._particleSystems.set(o, furnitureParticleSystem);
    }
    return this._particleSystems.size > 0;
  }
};
