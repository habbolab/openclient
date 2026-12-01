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
  parse(e) {
    this._occupiedTiles = [];
    let t = e.readInteger();
    for (let r = 0; r < t; r++) this._occupiedTiles.push({ x: e.readInteger(), y: e.readInteger() });
    return true;
  }
};
