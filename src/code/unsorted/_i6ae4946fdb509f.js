var _i6ae4946fdb509f = class {
  static {
    __name(this, "_i6ae4946fdb509f");
  }
  roomId = 0;
  sampleId = 0;
  flush() {
    this.roomId = this.sampleId = 0;
    return true;
  }
  parse(e) {
    this.roomId = e.readInteger();
    this.sampleId = e.readInteger();
    return true;
  }
};
