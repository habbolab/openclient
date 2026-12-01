var CallForHelpTopicData = class {
  static {
    __name(this, "CallForHelpTopicData");
  }
  name;
  id;
  consequence;
  constructor(e) {
    this.name = e.readString();
    this.id = e.readInteger();
    this.consequence = e.readString();
  }
};
