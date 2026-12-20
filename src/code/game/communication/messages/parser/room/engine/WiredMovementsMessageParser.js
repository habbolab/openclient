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
    let sourceX = wrapper.readInteger();
    let sourceY = wrapper.readInteger();
    let targetX = wrapper.readInteger();
    let targetY = wrapper.readInteger();
    let sourceZ = Number(wrapper.readString());
    let targetZ = Number(wrapper.readString());
    let userIndex = wrapper.readInteger();
    let moveTypeValue = wrapper.readInteger();
    let animationTime = wrapper.readInteger();
    let bodyDirection = wrapper.readInteger();
    let headDirection = wrapper.readInteger();
    let jumpPower = Number.NaN;
    if (wrapper.readBoolean()) {
      jumpPower = wrapper.readInteger();
    }
    return new WiredUserMoveMessageData(
      userIndex,
      new Vector3d(sourceX, sourceY, sourceZ),
      new Vector3d(targetX, targetY, targetZ),
      moveTypeValue === 0 ? SlideObjectMessageData.MOVE_TYPE_MOVE : SlideObjectMessageData.MOVE_TYPE_SLIDE,
      animationTime,
      bodyDirection,
      headDirection,
      jumpPower,
    );
  }
  static parseFurniMove(wrapper) {
    let sourceX = wrapper.readInteger();
    let sourceY = wrapper.readInteger();
    let targetX = wrapper.readInteger();
    let targetY = wrapper.readInteger();
    let sourceZ = Number(wrapper.readString());
    let targetZ = Number(wrapper.readString());
    let furniId = wrapper.readInteger();
    let animationTime = wrapper.readInteger();
    let rotation = wrapper.readInteger();
    let overshootingDistance = Number.NaN;
    if (wrapper.readBoolean()) {
      overshootingDistance = wrapper.readInteger();
    }
    let curveStrength = Number.NaN;
    if (wrapper.readBoolean()) {
      curveStrength = wrapper.readInteger();
    }
    return new WiredFurniMoveMessageData(
      furniId,
      new Vector3d(sourceX, sourceY, sourceZ),
      new Vector3d(targetX, targetY, targetZ),
      animationTime,
      rotation,
      overshootingDistance,
      curveStrength,
    );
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
