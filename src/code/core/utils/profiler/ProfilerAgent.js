var ProfilerAgent = class extends ProfilerAgentTask {
  constructor(receiver) {
    let qualifiedName = receiver != null ? getQualifiedClassName(receiver) : "UnknownReceiver";
    super(qualifiedName.slice(qualifiedName.lastIndexOf(":") + 1));
    this._receiver = receiver;
  }
  static {
    __name(this, "ProfilerAgent");
  }
  get receiver() {
    return this._receiver;
  }
  dispose() {
    this._receiver = null;
    super.dispose();
  }
  update(time) {
    if (!(this.paused || this._receiver == null)) {
      super.start();
      this._receiver.update(time);
      super.stop();
    }
  }
};
