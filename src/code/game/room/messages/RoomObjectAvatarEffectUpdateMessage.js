var RoomObjectAvatarEffectUpdateMessage = class extends RoomObjectUpdateStateMessage {
  constructor(effect = 0, delayMilliSeconds = 0) {
    super();
    this._effect = effect;
    this._delayMilliSeconds = delayMilliSeconds;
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
