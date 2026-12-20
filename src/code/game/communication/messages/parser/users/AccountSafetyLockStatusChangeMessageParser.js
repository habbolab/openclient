var AccountSafetyLockStatusChangeMessageParser = class {
  static {
    __name(this, "AccountSafetyLockStatusChangeMessageParser");
  }
  static SAFETY_LOCK_STATUS_LOCKED = 0;
  static SAFETY_LOCK_STATUS_UNLOCKED = 1;
  status = 0;
  flush() {
    return true;
  }
  parse(wrapper) {
    this.status = wrapper.readInteger();
    return true;
  }
};
