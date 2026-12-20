var StackedAdditionEntry = class {
  constructor(addition, layer, createdAt = 0, configId = 0, variableId = "", stackOrder = 0) {
    this.addition = addition;
    this.layer = layer;
    this.createdAt = createdAt;
    this.configId = configId;
    this.variableId = variableId;
    this.stackOrder = stackOrder;
    this.stackOrder |= 0;
    this.variableId = variableId ?? "";
  }
  static {
    __name(this, "StackedAdditionEntry");
  }
  sprite = new RoomObjectSprite();
  y = new VariableFxAnimatedScalar(0.003, 0.35, 0.01, 0.004);
  contributesToLayout = true;
  _initialized = false;
  _targetY = 0;
  setTarget(targetY, currentTime) {
    if (!this._initialized) {
      this.y.snapTo(targetY, currentTime);
      this._targetY = targetY;
      this._initialized = true;
      return true;
    }
    if (this._targetY === targetY) return false;
    let value = this.y.value;
    this._targetY = targetY;
    this.y.setTarget(targetY, currentTime);
    return this.y.value !== value;
  }
  needsAnimationTick(currentTime) {
    return this._initialized && this.y.needsUpdate(currentTime, 1);
  }
  freezePosition(currentTime) {
    let changed = this.y.update(currentTime);
    this.y.snapTo(this.y.value, currentTime);
    this._targetY = this.y.value;
    return changed;
  }
  dispose() {
    if (this.addition != null) {
      this.addition.dispose();
      this.addition = null;
    }
    if (this.sprite != null) {
      this.sprite.dispose();
      this.sprite = null;
    }
  }
};
