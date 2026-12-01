var TalentTrackMessageParser = class {
  static {
    __name(this, "TalentTrackMessageParser");
  }
  _talentTrack = null;
  flush() {
    this._talentTrack = null;
    return true;
  }
  parse(e) {
    this._talentTrack = new TalentTrack();
    this._talentTrack.parse(e);
    return true;
  }
  getTalentTrack() {
    return this._talentTrack;
  }
};
