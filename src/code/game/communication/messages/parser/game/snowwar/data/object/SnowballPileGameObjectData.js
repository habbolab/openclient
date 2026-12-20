var SnowballPileGameObjectData = class SnowballPileGameObjectData extends SnowWarGameObjectData {
  static {
    __name(this, "SnowballPileGameObjectData");
  }
  static NUMBER_OF_VARIABLES = 7;
  constructor(objectType, objectId) {
    super(objectType, objectId);
  }
  parse(wrapper) {
    this.parseVariables(wrapper, SnowballPileGameObjectData.NUMBER_OF_VARIABLES);
  }
  get locationX3D() {
    return this.getVariable(2);
  }
  get locationY3D() {
    return this.getVariable(3);
  }
  get maxSnowballs() {
    return this.getVariable(4);
  }
  get snowballCount() {
    return this.getVariable(5);
  }
  get fuseObjectId() {
    return this.getVariable(6);
  }
};
SnowWarGameObjectData.register(SnowWarGameObjectData.OBJECT_TYPE_SNOWBALL_PILE, SnowballPileGameObjectData);
