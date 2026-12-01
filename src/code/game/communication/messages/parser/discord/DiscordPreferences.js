var DiscordPreferences = class DiscordPreferences {
  static {
    __name(this, "DiscordPreferences");
  }
  constructor(e, t, r, a, s) {
    this._version = e;
    this._showHabbo = t;
    this._shareActivity = r;
    this._hideInHiddenRooms = a;
    this._allowJoining = s;
  }
  static readFromData(e) {
    let t = e.readInteger();
    let r = e.readBoolean();
    let a = e.readBoolean();
    let s = e.readBoolean();
    let o = e.readBoolean();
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
