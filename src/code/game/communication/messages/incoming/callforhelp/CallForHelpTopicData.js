var CallForHelpTopicData = class {
  static {
    __name(this, "CallForHelpTopicData");
  }
  name;
  id;
  consequence;
  constructor(wrapper) {
    this.name = wrapper.readString();
    this.id = wrapper.readInteger();
    this.consequence = wrapper.readString();
  }
};
