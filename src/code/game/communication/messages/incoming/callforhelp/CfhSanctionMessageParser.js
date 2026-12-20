var CfhSanctionMessageParser = class {
  static {
    __name(this, "CfhSanctionMessageParser");
  }
  issueId = -1;
  accountId = -1;
  sanctionType = null;
  flush() {
    this.issueId = -1;
    this.accountId = -1;
    this.sanctionType = null;
    return true;
  }
  parse(wrapper) {
    this.issueId = wrapper.readInteger();
    this.accountId = wrapper.readInteger();
    this.sanctionType = new CfhSanctionTypeData(wrapper);
    return true;
  }
};
