var FurnitureFireworksVisualization = class extends AnimatedFurnitureVisualization {
  static {
    __name(this, "FurnitureFireworksVisualization");
  }
  _particleSystems = new Map();
  _currentParticleSystem = null;
  dispose() {
    super.dispose();
    this._currentParticleSystem = null;
    for (let particleSystem of this._particleSystems.values()) particleSystem.dispose();
    this._particleSystems.clear();
  }
  updateObject(scale, direction) {
    if (!super.updateObject(scale, direction)) return false;
    if (this._particleSystems.size === 0) {
      this.readDefinition();
      if (this._particleSystems.size > 0) {
        this._currentParticleSystem = this._particleSystems.get(scale) ?? null;
      }
    } else {
      let particleSystem = this._particleSystems.get(scale) ?? null;
      if (particleSystem !== this._currentParticleSystem) {
        particleSystem?.copyStateFrom(this._currentParticleSystem);
        this._currentParticleSystem?.reset();
        this._currentParticleSystem = particleSystem;
      }
    }
    return true;
  }
  updateSprites(scale, updateAll, layerMask) {
    super.updateSprites(scale, updateAll, layerMask);
    this._currentParticleSystem?.updateSprites();
  }
  updateAnimation(scale) {
    this._currentParticleSystem?.updateAnimation();
    return super.updateAnimation(scale);
  }
  setAnimation(animationId) {
    this._currentParticleSystem?.setAnimation(animationId);
    super.setAnimation(animationId);
  }
  getSpriteYOffset(scale, direction, layerId) {
    return this._currentParticleSystem?.controlsSprite(layerId)
      ? this._currentParticleSystem.getSpriteYOffset(scale, direction, layerId)
      : super.getSpriteYOffset(scale, direction, layerId);
  }
  readDefinition() {
    let string = this.object?.getModel()?.getString(RoomObjectVariableEnum.FURNITURE_FIREWORKS_DATA) ?? "";
    if (string.length === 0) return false;
    let xml = xmlFactory(string);
    for (let node of xml.child("particlesystem").toArray()) {
      let particleSystemXml = node;
      let sizeText = String(particleSystemXml.attribute("size"));
      if (sizeText.length === 0) continue;
      let size = Number.parseInt(sizeText, 10);
      let furnitureParticleSystem = new FurnitureParticleSystem(this);
      furnitureParticleSystem.parseData(particleSystemXml);
      this._particleSystems.set(size, furnitureParticleSystem);
    }
    return this._particleSystems.size > 0;
  }
};
