var RoomObjectAvatarDirectionUpdateMessage = class extends RoomObjectUpdateMessage {
  constructor(t, r, dirHead) {
    super(t, r);
    this._dirHead = dirHead;
  }
  static {
    __name(this, "RoomObjectAvatarDirectionUpdateMessage");
  }
  get dirHead() {
    return this._dirHead;
  }
};
