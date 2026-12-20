var SnowWarGameObjectData = class SnowWarGameObjectData {
  static {
    __name(this, "SnowWarGameObjectData");
  }
  static OBJECT_TYPE_HUMAN = 5;
  static OBJECT_TYPE_SNOWBALL = 1;
  static OBJECT_TYPE_SNOWBALL_MACHINE = 4;
  static OBJECT_TYPE_SNOWBALL_PILE = 3;
  static OBJECT_TYPE_TREE = 2;
  static OBJECT_TYPE_SNOWMAN_OBJECTIVE = 6;
  static _registeredClasses = new Map();
  _variables = [];
  get type() {
    return this.getVariable(0);
  }
  get id() {
    return this.getVariable(1);
  }
  getVariable(index) {
    return this._variables[index];
  }
  setVariable(index, value) {
    this._variables[index] = value;
  }
  constructor(objectType, objectId) {
    this.setVariable(0, objectType);
    this.setVariable(1, objectId);
  }
  parseVariables(wrapper, numberOfVariables) {
    for (let i = 2; i < numberOfVariables; ++i) this._variables.push(wrapper.readInteger());
  }
  parse(wrapper) {}
  static register(objectType, objectClass) {
    SnowWarGameObjectData._registeredClasses.set(objectType, objectClass);
  }
  static create(objectType, objectId) {
    let objectClass = SnowWarGameObjectData._registeredClasses.get(objectType);
    return objectClass == null ? null : new objectClass(objectType, objectId);
  }
};
