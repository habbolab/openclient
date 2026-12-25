var SpeechVisibilityContext = class {
  static {
    __name(this, "SpeechVisibilityContext");
  }
  isSpeechVisibilityEnabled;
  constructor(wrapper) {
    this.isSpeechVisibilityEnabled = wrapper.readBoolean();
  }
};
