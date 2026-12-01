var CallForHelpCategoryData = class {
  static {
    __name(this, "CallForHelpCategoryData");
  }
  name;
  topics = [];
  _disposed = false;
  constructor(e) {
    this.name = e.readString();
    let t = e.readInteger();
    for (let r = 0; r < t; r++) this.topics.push(new CallForHelpTopicData(e));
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
