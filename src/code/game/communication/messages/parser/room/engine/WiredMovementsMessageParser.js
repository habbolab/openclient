var WiredMovementsMessageParser = class WiredMovementsMessageParser {
  static {
    __name(this, "WiredMovementsMessageParser");
  }
  _userMoves = [];
  _furniMoves = [];
  _wallItemMoves = [];
  _userDirectionUpdates = [];
  flush() {
    this._userMoves = [];
    this._furniMoves = [];
    this._wallItemMoves = [];
    this._userDirectionUpdates = [];
    return true;
  }
  parse(e) {
    if (!e) return false;
    this.flush();
    let t = e.readInteger();
    for (let r = 0; r < t; r++)
      switch (e.readInteger()) {
        case 0:
          this._userMoves.push(WiredMovementsMessageParser.parseUserMove(e));
          break;
        case 1:
          this._furniMoves.push(WiredMovementsMessageParser.parseFurniMove(e));
          break;
        case 2:
          this._wallItemMoves.push(WiredMovementsMessageParser.parseWallItemMove(e));
          break;
        case 3:
          this._userDirectionUpdates.push(WiredMovementsMessageParser.parseUserDirUpdate(e));
          break;
      }
    return true;
  }
  static parseUserMove(e) {
    let t = e.readInteger();
    let r = e.readInteger();
    let a = e.readInteger();
    let s = e.readInteger();
    let o = Number(e.readString());
    let d = Number(e.readString());
    let c = e.readInteger();
    let f = e.readInteger();
    let l = e.readInteger();
    let b = e.readInteger();
    let _ = e.readInteger();
    let u = Number.NaN;
    if (e.readBoolean()) {
      u = e.readInteger();
    }
    return new WiredUserMoveMessageData(
      c,
      new Vector3d(t, r, o),
      new Vector3d(a, s, d),
      f === 0 ? SlideObjectMessageData.MOVE_TYPE_MOVE : SlideObjectMessageData.MOVE_TYPE_SLIDE,
      l,
      b,
      _,
      u,
    );
  }
  static parseFurniMove(e) {
    let t = e.readInteger();
    let r = e.readInteger();
    let a = e.readInteger();
    let s = e.readInteger();
    let o = Number(e.readString());
    let d = Number(e.readString());
    let c = e.readInteger();
    let f = e.readInteger();
    let l = e.readInteger();
    let b = Number.NaN;
    if (e.readBoolean()) {
      b = e.readInteger();
    }
    let _ = Number.NaN;
    if (e.readBoolean()) {
      _ = e.readInteger();
    }
    return new WiredFurniMoveMessageData(c, new Vector3d(t, r, o), new Vector3d(a, s, d), f, l, b, _);
  }
  static parseWallItemMove(e) {
    return new WiredWallItemMoveMessageData(
      e.readInteger(),
      e.readBoolean(),
      e.readInteger(),
      e.readInteger(),
      e.readInteger(),
      e.readInteger(),
      e.readInteger(),
      e.readInteger(),
      e.readInteger(),
      e.readInteger(),
      e.readInteger(),
    );
  }
  static parseUserDirUpdate(e) {
    return new UserDirectionUpdateMessageData(e.readInteger(), e.readInteger(), e.readInteger());
  }
  get userMoves() {
    return this._userMoves;
  }
  get furniMoves() {
    return this._furniMoves;
  }
  get wallItemMoves() {
    return this._wallItemMoves;
  }
  get userDirectionUpdates() {
    return this._userDirectionUpdates;
  }
};
