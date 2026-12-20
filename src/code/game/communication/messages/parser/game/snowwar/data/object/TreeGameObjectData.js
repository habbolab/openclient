var TreeGameObjectData = class TreeGameObjectData extends SnowWarGameObjectData {
  static {
    __name(this, "TreeGameObjectData");
  }
  static NUMBER_OF_VARIABLES = 9;
  constructor(objectType, objectId) {
    super(objectType, objectId);
  }
  parse(wrapper) {
    this.parseVariables(wrapper, TreeGameObjectData.NUMBER_OF_VARIABLES);
  }
  get locationX3D() {
    return this.getVariable(2);
  }
  get locationY3D() {
    return this.getVariable(3);
  }
  get direction() {
    return this.getVariable(4);
  }
  get height() {
    return this.getVariable(5);
  }
  get fuseObjectId() {
    return this.getVariable(6);
  }
  get maxHits() {
    return this.getVariable(7);
  }
  get hits() {
    return this.getVariable(8);
  }
};
SnowWarGameObjectData.register(SnowWarGameObjectData.OBJECT_TYPE_TREE, TreeGameObjectData);
