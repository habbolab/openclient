var SnowballMachineGameObjectData = class SnowballMachineGameObjectData extends SnowWarGameObjectData {
  static {
    __name(this, "SnowballMachineGameObjectData");
  }
  static NUMBER_OF_VARIABLES = 8;
  constructor(objectType, objectId) {
    super(objectType, objectId);
  }
  parse(wrapper) {
    this.parseVariables(wrapper, SnowballMachineGameObjectData.NUMBER_OF_VARIABLES);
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
  get maxSnowballs() {
    return this.getVariable(5);
  }
  get snowballCount() {
    return this.getVariable(6);
  }
  get fuseObjectId() {
    return this.getVariable(7);
  }
};
SnowWarGameObjectData.register(SnowWarGameObjectData.OBJECT_TYPE_SNOWBALL_MACHINE, SnowballMachineGameObjectData);
