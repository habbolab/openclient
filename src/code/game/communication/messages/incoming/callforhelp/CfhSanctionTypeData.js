var CfhSanctionTypeData = class {
  static {
    __name(this, "CfhSanctionTypeData");
  }
  name;
  sanctionLengthInHours;
  avatarOnly;
  tradeLockInfo;
  machineBanInfo;
  constructor(wrapper) {
    this.name = wrapper.readString();
    this.sanctionLengthInHours = wrapper.readInteger();
    wrapper.readInteger();
    this.avatarOnly = wrapper.readBoolean();
    this.tradeLockInfo = wrapper.bytesAvailable ? wrapper.readString() : "";
    this.machineBanInfo = wrapper.bytesAvailable ? wrapper.readString() : "";
  }
};
