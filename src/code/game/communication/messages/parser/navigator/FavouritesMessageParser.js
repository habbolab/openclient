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
  parse(wrapper) {
    this._limit = wrapper.readInteger();
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) this._favouriteRoomIds.push(wrapper.readInteger());
    return true;
  }
  get limit() {
    return this._limit;
  }
  get favouriteRoomIds() {
    return this._favouriteRoomIds;
  }
};
