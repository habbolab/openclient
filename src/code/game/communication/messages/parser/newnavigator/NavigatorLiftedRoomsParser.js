var NavigatorLiftedRoomsParser = class {
  static {
    __name(this, "NavigatorLiftedRoomsParser");
  }
  _liftedRooms = [];
  flush() {
    this._liftedRooms = [];
    return true;
  }
  parse(e) {
    let t = e.readInteger();
    for (let r = 0; r < t; r++) this._liftedRooms.push(new LiftedRoomData(e));
    return true;
  }
  get liftedRooms() {
    return this._liftedRooms;
  }
};
