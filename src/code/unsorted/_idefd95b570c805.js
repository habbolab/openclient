var _idefd95b570c805 = class _idefd95b570c805 extends FlashEvent {
  constructor(t) {
    super(_idefd95b570c805.UPDATED);
    this.count = t;
  }
  static {
    __name(this, "_idefd95b570c805");
  }
  static UPDATED = "groupInvitationCountUpdated";
  clone() {
    return new _idefd95b570c805(this.count);
  }
};
