var FavouritesMessageParser = class {
  static {
    __name(this, "FavouritesMessageParser");
  }
  _limit = 0;
  _favouriteRoomIds = [];
  flush() {
    this._favouriteRoomIds = [];
    return true;
  }
  parse(e) {
    this._limit = e.readInteger();
    let t = e.readInteger();
    for (let r = 0; r < t; r++) this._favouriteRoomIds.push(e.readInteger());
    return true;
  }
  get limit() {
    return this._limit;
  }
  get favouriteRoomIds() {
    return this._favouriteRoomIds;
  }
};
