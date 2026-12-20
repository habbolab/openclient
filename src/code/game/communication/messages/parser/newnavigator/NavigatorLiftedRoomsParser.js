var NavigatorLiftedRoomsParser = class {
  static {
    __name(this, "NavigatorLiftedRoomsParser");
  }
  _liftedRooms = [];
  flush() {
    this._liftedRooms = [];
    return true;
  }
  parse(wrapper) {
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) this._liftedRooms.push(new LiftedRoomData(wrapper));
    return true;
  }
  get liftedRooms() {
    return this._liftedRooms;
  }
};
