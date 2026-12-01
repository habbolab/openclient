var MySanctionStatusMessageParser = class {
  static {
    __name(this, "MySanctionStatusMessageParser");
  }
  sanctions = [];
  flush() {
    this.sanctions = [];
    return true;
  }
  parse(e) {
    this.sanctions = [];
    let t = e.readInteger();
    for (let r = 0; r < t; r++) {
      let a = new SanctionDTO();
      a.currentSanction = this.readSanctionType(e);
      a.sanctionDescription = e.readString();
      a.isGradualSanction = e.readBoolean();
      a.probationHoursLeft = e.readInteger();
      a.nextSanction = this.readSanctionType(e);
      this.sanctions.push(a);
    }
    return true;
  }
  readSanctionType(e) {
    let t = new SanctionType();
    t.name = e.readString();
    t.sanctionLengthHours = e.readInteger();
    t.probationDays = e.readInteger();
    return t;
  }
};
