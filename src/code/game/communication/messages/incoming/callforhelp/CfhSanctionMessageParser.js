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
  parse(e) {
    this.issueId = e.readInteger();
    this.accountId = e.readInteger();
    this.sanctionType = new CfhSanctionTypeData(e);
    return true;
  }
};
