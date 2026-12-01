var RoomObjectAvatarDirectionUpdateMessage = class extends RoomObjectUpdateMessage {
  constructor(t, r, a) {
    super(t, r);
    this._dirHead = a;
  }
  static {
    __name(this, "RoomObjectAvatarDirectionUpdateMessage");
  }
  get dirHead() {
    return this._dirHead;
  }
};
