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
  parse(wrapper) {
    this._disabled = wrapper.readBoolean();
    this._tracks = [];
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) this._tracks.push(new RewardTrackData(wrapper));
    this._reload = wrapper.readBoolean();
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
