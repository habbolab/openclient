var RewardTracksMessageParser = class {
  static {
    __name(this, "RewardTracksMessageParser");
  }
  _disabled = false;
  _tracks = null;
  _reload = false;
  flush() {
    this._disabled = false;
    this._tracks = null;
    this._reload = false;
    return true;
  }
  parse(e) {
    this._disabled = e.readBoolean();
    this._tracks = [];
    let t = e.readInteger();
    for (let r = 0; r < t; r++) this._tracks.push(new RewardTrackData(e));
    this._reload = e.readBoolean();
    return true;
  }
  get disabled() {
    return this._disabled;
  }
  get tracks() {
    return this._tracks;
  }
  get reload() {
    return this._reload;
  }
};
