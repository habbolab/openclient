var ProfilerAgent = class extends ProfilerAgentTask {
  constructor(receiver) {
    let r = receiver != null ? getQualifiedClassName(receiver) : "UnknownReceiver";
    super(r.slice(r.lastIndexOf(":") + 1));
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
  update(t) {
    if (!(this.paused || this._receiver == null)) {
      super.start();
      this._receiver.update(t);
      super.stop();
    }
  }
};
