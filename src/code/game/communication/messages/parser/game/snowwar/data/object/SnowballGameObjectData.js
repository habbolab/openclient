var SnowballGameObjectData = class SnowballGameObjectData extends SnowWarGameObjectData {
  static {
    __name(this, "SnowballGameObjectData");
  }
  static NUMBER_OF_VARIABLES = 11;
  static TRAJECTORY_LONG_LOB = 2;
  static TRAJECTORY_QUICK_THROW = 0;
  static TRAJECTORY_SHORT_LOB = 1;
  constructor(objectType, objectId) {
    super(objectType, objectId);
  }
  parse(wrapper) {
    this.parseVariables(wrapper, SnowballGameObjectData.NUMBER_OF_VARIABLES);
  }
  get locationX3D() {
    return this.getVariable(2);
  }
  get locationY3D() {
    return this.getVariable(3);
  }
  get locationZ3D() {
    return this.getVariable(4);
  }
  get movementDirection360() {
    return this.getVariable(5);
  }
  get trajectory() {
    return this.getVariable(6);
  }
  get timeToLive() {
    return this.getVariable(7);
  }
  get throwingHuman() {
    return this.getVariable(8);
  }
  get parabolaOffset() {
    return this.getVariable(9);
  }
  get planarVelocity() {
    return this.getVariable(10);
  }
};
SnowWarGameObjectData.register(SnowWarGameObjectData.OBJECT_TYPE_SNOWBALL, SnowballGameObjectData);
