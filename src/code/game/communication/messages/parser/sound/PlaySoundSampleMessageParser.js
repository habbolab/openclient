var PlaySoundSampleMessageParser = class {
  static {
    __name(this, "PlaySoundSampleMessageParser");
  }
  roomId = 0;
  sampleId = 0;
  flush() {
    this.roomId = this.sampleId = 0;
    return true;
  }
  parse(wrapper) {
    this.roomId = wrapper.readInteger();
    this.sampleId = wrapper.readInteger();
    return true;
  }
};
