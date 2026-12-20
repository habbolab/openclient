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
  parse(wrapper) {
    if (!wrapper) return false;
    this.flush();
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++)
      switch (wrapper.readInteger()) {
        case 0:
          this._userMoves.push(WiredMovementsMessageParser.parseUserMove(wrapper));
          break;
        case 1:
          this._furniMoves.push(WiredMovementsMessageParser.parseFurniMove(wrapper));
          break;
        case 2:
          this._wallItemMoves.push(WiredMovementsMessageParser.parseWallItemMove(wrapper));
          break;
        case 3:
          this._userDirectionUpdates.push(WiredMovementsMessageParser.parseUserDirUpdate(wrapper));
          break;
      }
    return true;
  }
  static parseUserMove(wrapper) {
    let t = wrapper.readInteger();
    let r = wrapper.readInteger();
    let a = wrapper.readInteger();
    let s = wrapper.readInteger();
    let o = Number(wrapper.readString());
    let d = Number(wrapper.readString());
    let c = wrapper.readInteger();
    let f = wrapper.readInteger();
    let l = wrapper.readInteger();
    let b = wrapper.readInteger();
    let _ = wrapper.readInteger();
    let u = Number.NaN;
    if (wrapper.readBoolean()) {
      u = wrapper.readInteger();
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
  static parseFurniMove(wrapper) {
    let t = wrapper.readInteger();
    let r = wrapper.readInteger();
    let a = wrapper.readInteger();
    let s = wrapper.readInteger();
    let o = Number(wrapper.readString());
    let d = Number(wrapper.readString());
    let c = wrapper.readInteger();
    let f = wrapper.readInteger();
    let l = wrapper.readInteger();
    let b = Number.NaN;
    if (wrapper.readBoolean()) {
      b = wrapper.readInteger();
    }
    let _ = Number.NaN;
    if (wrapper.readBoolean()) {
      _ = wrapper.readInteger();
    }
    return new WiredFurniMoveMessageData(c, new Vector3d(t, r, o), new Vector3d(a, s, d), f, l, b, _);
  }
  static parseWallItemMove(wrapper) {
    return new WiredWallItemMoveMessageData(
      wrapper.readInteger(),
      wrapper.readBoolean(),
      wrapper.readInteger(),
      wrapper.readInteger(),
      wrapper.readInteger(),
      wrapper.readInteger(),
      wrapper.readInteger(),
      wrapper.readInteger(),
      wrapper.readInteger(),
      wrapper.readInteger(),
      wrapper.readInteger(),
    );
  }
  static parseUserDirUpdate(wrapper) {
    return new UserDirectionUpdateMessageData(wrapper.readInteger(), wrapper.readInteger(), wrapper.readInteger());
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
