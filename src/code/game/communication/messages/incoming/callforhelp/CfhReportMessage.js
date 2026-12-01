var CfhReportMessage = class {
  static {
    __name(this, "CfhReportMessage");
  }
  static APPEAL_STATUS_NO_ACTION = 3;
  static APPEAL_STATUS_ACTION = 2;
  static APPEAL_STATUS_NONE = 0;
  static STATUS_PENDING = 1;
  id;
  creationTime;
  userMessage;
  userCategory;
  reportedAccountName;
  closeTime;
  sanctioned;
  sanctionGivenByAutoModeration;
  appealStatus;
  appealCreationTime;
  appealResolutionTime;
  constructor(e) {
    this.id = Number(e.readLong());
    this.creationTime = Number(e.readLong());
    this.userMessage = e.readString();
    this.userCategory = e.readInteger();
    this.reportedAccountName = e.readString();
    this.closeTime = Number(e.readLong());
    this.sanctioned = e.readBoolean();
    this.sanctionGivenByAutoModeration = e.readBoolean();
    this.appealStatus = e.readByte();
    this.appealCreationTime = Number(e.readLong());
    this.appealResolutionTime = Number(e.readLong());
  }
};
