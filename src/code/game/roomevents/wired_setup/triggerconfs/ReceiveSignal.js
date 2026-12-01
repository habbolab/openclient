var ReceiveSignal = class extends DefaultTriggerConf {
  static {
    __name(this, "ReceiveSignal");
  }
  get code() {
    return TriggerConfCodes.RECEIVE_SIGNAL;
  }
};
