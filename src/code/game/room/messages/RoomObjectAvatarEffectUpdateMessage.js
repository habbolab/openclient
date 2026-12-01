var RoomObjectAvatarEffectUpdateMessage = class extends RoomObjectUpdateStateMessage {
  constructor(t = 0, r = 0) {
    super();
    this._effect = t;
    this._delayMilliSeconds = r;
  }
  static {
    __name(this, "RoomObjectAvatarEffectUpdateMessage");
  }
  get effect() {
    return this._effect;
  }
  get delayMilliSeconds() {
    return this._delayMilliSeconds;
  }
};
