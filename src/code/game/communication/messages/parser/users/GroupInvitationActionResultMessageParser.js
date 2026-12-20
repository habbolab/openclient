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
  parse(wrapper) {
    this._reaf86645649809 = wrapper.readInteger();
    this.groupId = wrapper.readInteger();
    this.action = wrapper.readInteger();
    this.resultCode = wrapper.readInteger();
    this._rd62d24a99e78c3 = wrapper.readBoolean();
    this._r259bb35b19426e = wrapper.readBoolean();
    this._r95e301e53ba056 = this._r259bb35b19426e ? wrapper.readInteger() : 0;
    this._r50844456676fa9 = wrapper.readBoolean();
    this.group = this._r50844456676fa9 ? new HabboGroupSummaryData(wrapper) : null;
    return true;
  }
};
