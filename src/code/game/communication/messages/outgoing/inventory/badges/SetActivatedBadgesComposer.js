var SetActivatedBadgesComposer = class SetActivatedBadgesComposer {
  static {
    __name(this, "SetActivatedBadgesComposer");
  }
  static MAX_ACTIVATED_BADGES = 5;
  _activatedBadges = [];
  addActivatedBadge(e) {
    if (!(this._activatedBadges.length >= SetActivatedBadgesComposer.MAX_ACTIVATED_BADGES)) {
      this._activatedBadges.push(e);
    }
  }
  getMessageArray() {
    let e = [];
    for (let t = 1; t <= SetActivatedBadgesComposer.MAX_ACTIVATED_BADGES; t++) {
      e.push(t);
      e.push(t <= this._activatedBadges.length ? this._activatedBadges[t - 1] : "");
    }
    return e;
  }
  dispose() {}
};
