var DiscordPreferences = class DiscordPreferences {
  static {
    __name(this, "DiscordPreferences");
  }
  constructor(version, showHabbo, shareActivity, hideInHiddenRooms, allowJoining) {
    this._version = version;
    this._showHabbo = showHabbo;
    this._shareActivity = shareActivity;
    this._hideInHiddenRooms = hideInHiddenRooms;
    this._allowJoining = allowJoining;
  }
  static readFromData(wrapper) {
    let t = wrapper.readInteger();
    let r = wrapper.readBoolean();
    let a = wrapper.readBoolean();
    let s = wrapper.readBoolean();
    let o = wrapper.readBoolean();
    return new DiscordPreferences(t, r, a, s, o);
  }
  get version() {
    return this._version;
  }
  get showHabbo() {
    return this._showHabbo;
  }
  get shareActivity() {
    return this._shareActivity;
  }
  get hideInHiddenRooms() {
    return this._hideInHiddenRooms;
  }
  get allowJoining() {
    return this._allowJoining;
  }
};
