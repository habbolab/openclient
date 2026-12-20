var SetActivatedBadgesComposer = class SetActivatedBadgesComposer {
  static {
    __name(this, "SetActivatedBadgesComposer");
  }
  static MAX_ACTIVATED_BADGES = 5;
  _activatedBadges = [];
  addActivatedBadge(activatedBadge) {
    if (!(this._activatedBadges.length >= SetActivatedBadgesComposer.MAX_ACTIVATED_BADGES)) {
      this._activatedBadges.push(activatedBadge);
    }
  }
  getMessageArray() {
    let e = [];
    for (let i = 1; i <= SetActivatedBadgesComposer.MAX_ACTIVATED_BADGES; i++) {
      e.push(i);
      e.push(i <= this._activatedBadges.length ? this._activatedBadges[i - 1] : "");
    }
    return e;
  }
  dispose() {}
};
