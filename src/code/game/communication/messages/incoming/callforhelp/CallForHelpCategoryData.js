var CallForHelpCategoryData = class {
  static {
    __name(this, "CallForHelpCategoryData");
  }
  name;
  topics = [];
  _disposed = false;
  constructor(wrapper) {
    this.name = wrapper.readString();
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) this.topics.push(new CallForHelpTopicData(wrapper));
  }
  get disposed() {
    return this._disposed;
  }
  dispose() {
    if (!this._disposed) {
      this._disposed = true;
      this.topics.length = 0;
    }
  }
};
