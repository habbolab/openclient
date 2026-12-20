var RoomObjectAvatarDirectionUpdateMessage = class extends RoomObjectUpdateMessage {
  constructor(loc, dir, dirHead) {
    super(loc, dir);
    this._dirHead = dirHead;
  }
  static {
    __name(this, "RoomObjectAvatarDirectionUpdateMessage");
  }
  get dirHead() {
    return this._dirHead;
  }
};
