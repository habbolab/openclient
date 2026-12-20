var SnowmanGameObjectData = class SnowmanGameObjectData extends SnowWarGameObjectData {
  static {
    __name(this, "SnowmanGameObjectData");
  }
  static NUMBER_OF_VARIABLES = 12;
  parse(wrapper) {
    this.parseVariables(wrapper, SnowmanGameObjectData.NUMBER_OF_VARIABLES);
    parseSnowmanOutcome(this.getVariable(11));
  }
  get snowmanLocationX() {
    return this.getVariable(2);
  }
  get snowmanLocationY() {
    return this.getVariable(3);
  }
  get direction() {
    return this.getVariable(4);
  }
  get collisionHeight() {
    return this.getVariable(5);
  }
  get maxHitPoints() {
    return this.getVariable(6);
  }
  get hitPoints() {
    return this.getVariable(7);
  }
  get currentWave() {
    return this.getVariable(8);
  }
  get totalWaves() {
    return this.getVariable(9);
  }
  get enemiesRemaining() {
    return this.getVariable(10);
  }
  get outcome() {
    return parseSnowmanOutcome(this.getVariable(11));
  }
};
SnowWarGameObjectData.register(SnowWarGameObjectData.OBJECT_TYPE_SNOWMAN_OBJECTIVE, SnowmanGameObjectData);
