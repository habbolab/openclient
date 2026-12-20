var RoomOccupiedTilesMessageParser = class {
  static {
    __name(this, "RoomOccupiedTilesMessageParser");
  }
  _occupiedTiles = [];
  get occupiedTiles() {
    return this._occupiedTiles;
  }
  flush() {
    this._occupiedTiles = [];
    return true;
  }
  parse(wrapper) {
    this._occupiedTiles = [];
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) this._occupiedTiles.push({ x: wrapper.readInteger(), y: wrapper.readInteger() });
    return true;
  }
};
