var GroupInvitationActionResultMessageParser = class {
  static {
    __name(this, "GroupInvitationActionResultMessageParser");
  }
  _reaf86645649809 = 0;
  groupId = 0;
  action = 0;
  resultCode = 0;
  _rd62d24a99e78c3 = false;
  _r259bb35b19426e = false;
  _r95e301e53ba056 = 0;
  _r50844456676fa9 = false;
  group = null;
  flush() {
    this.group = null;
    return true;
  }
  parse(e) {
    this._reaf86645649809 = e.readInteger();
    this.groupId = e.readInteger();
    this.action = e.readInteger();
    this.resultCode = e.readInteger();
    this._rd62d24a99e78c3 = e.readBoolean();
    this._r259bb35b19426e = e.readBoolean();
    this._r95e301e53ba056 = this._r259bb35b19426e ? e.readInteger() : 0;
    this._r50844456676fa9 = e.readBoolean();
    this.group = this._r50844456676fa9 ? new HabboGroupSummaryData(e) : null;
    return true;
  }
};
