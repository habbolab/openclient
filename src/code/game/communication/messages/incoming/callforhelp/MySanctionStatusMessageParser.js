var MySanctionStatusMessageParser = class {
  static {
    __name(this, "MySanctionStatusMessageParser");
  }
  sanctions = [];
  flush() {
    this.sanctions = [];
    return true;
  }
  parse(wrapper) {
    this.sanctions = [];
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) {
      let sanctionDTO = new SanctionDTO();
      sanctionDTO.currentSanction = this.readSanctionType(wrapper);
      sanctionDTO.sanctionDescription = wrapper.readString();
      sanctionDTO.isGradualSanction = wrapper.readBoolean();
      sanctionDTO.probationHoursLeft = wrapper.readInteger();
      sanctionDTO.nextSanction = this.readSanctionType(wrapper);
      this.sanctions.push(sanctionDTO);
    }
    return true;
  }
  readSanctionType(wrapper) {
    let sanctionType = new SanctionType();
    sanctionType.name = wrapper.readString();
    sanctionType.sanctionLengthHours = wrapper.readInteger();
    sanctionType.probationDays = wrapper.readInteger();
    return sanctionType;
  }
};
