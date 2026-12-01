var CfhSanctionTypeData = class {
  static {
    __name(this, "CfhSanctionTypeData");
  }
  name;
  sanctionLengthInHours;
  avatarOnly;
  tradeLockInfo;
  machineBanInfo;
  constructor(e) {
    this.name = e.readString();
    this.sanctionLengthInHours = e.readInteger();
    e.readInteger();
    this.avatarOnly = e.readBoolean();
    this.tradeLockInfo = e.bytesAvailable ? e.readString() : "";
    this.machineBanInfo = e.bytesAvailable ? e.readString() : "";
  }
};
