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
  getVariable(e) {
    return this._variables[e];
  }
  setVariable(e, t) {
    this._variables[e] = t;
  }
  constructor(e, t) {
    this.setVariable(0, e);
    this.setVariable(1, t);
  }
  parseVariables(wrapper, t) {
    for (let i = 2; i < t; ++i) this._variables.push(wrapper.readInteger());
  }
  parse(wrapper) {}
  static register(e, t) {
    SnowWarGameObjectData._registeredClasses.set(e, t);
  }
  static create(e, t) {
    let r = SnowWarGameObjectData._registeredClasses.get(e);
    return r == null ? null : new r(e, t);
  }
};
