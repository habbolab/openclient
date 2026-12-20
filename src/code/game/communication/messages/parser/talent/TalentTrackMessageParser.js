var TalentTrackMessageParser = class {
  static {
    __name(this, "TalentTrackMessageParser");
  }
  _talentTrack = null;
  flush() {
    this._talentTrack = null;
    return true;
  }
  parse(wrapper) {
    this._talentTrack = new TalentTrack();
    this._talentTrack.parse(wrapper);
    return true;
  }
  getTalentTrack() {
    return this._talentTrack;
  }
};
