var SelectorTypes = class {
  static {
    __name(this, "SelectorTypes");
  }
  _types = [];
  constructor() {
    this._types.push(new FurniByType());
    this._types.push(new FurniPicks());
    this._types.push(new UsersByType());
    this._types.push(new UsersInTeam());
    this._types.push(new FurniOnFurni());
    this._types.push(new FurniFromSignal());
    this._types.push(new FurniInNeighborhood());
    this._types.push(new FurniInArea());
    this._types.push(new UsersOnFurni());
    this._types.push(new UsersPerformingAction());
    this._types.push(new UsersFromSignal());
    this._types.push(new UsersByName());
    this._types.push(new UsersInNeighborhood());
    this._types.push(new UsersInArea());
    this._types.push(new UsersWithHanditem());
    this._types.push(new UsersInGroup());
    this._types.push(new FurniWithAltitude());
    this._types.push(new FurniWithVariable());
    this._types.push(new UsersWithVariable());
    this._types.push(new RemoteSelector());
  }
  getElementByCode(code) {
    for (let type of this._types) if (type.code === code) return type;
    return null;
  }
  getKey() {
    return "selector";
  }
  acceptTriggerable(triggerable) {
    return triggerable instanceof SelectorDefinition;
  }
};
