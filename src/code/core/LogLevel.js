var LogLevel = class LogLevel {
  constructor(key, value) {
    this._key = key;
    this._value = value;
    if (LogLevel._initialized) {
      Core.error("LogLevel is a Core-level Class only!", true);
    }
  }
  static {
    __name(this, "LogLevel");
  }
  static _initialized = false;
  static OFF = new LogLevel("OFF", 1);
  static DEBUG = new LogLevel("DEBUG", 2);
  static INFO = new LogLevel("INFO", 4);
  static WARN = new LogLevel("WARN", 8);
  static ERROR = new LogLevel("ERROR", 16);
  static FATAL = new LogLevel("FATAL", 32);
  static ALL = new LogLevel(
    "ALL",
    LogLevel.DEBUG.value | LogLevel.INFO.value | LogLevel.WARN.value | LogLevel.ERROR.value | LogLevel.FATAL.value,
  );
  static {
    this._initialized = true;
  }
  get value() {
    return this._value;
  }
  get key() {
    return this._key;
  }
  static getLogLevelByKey(key) {
    switch (key.toUpperCase()) {
      case LogLevel.OFF.key:
        return LogLevel.OFF;
      case LogLevel.DEBUG.key:
        return LogLevel.DEBUG;
      case LogLevel.INFO.key:
        return LogLevel.INFO;
      case LogLevel.WARN.key:
        return LogLevel.WARN;
      case LogLevel.ERROR.key:
        return LogLevel.ERROR;
      case LogLevel.FATAL.key:
        return LogLevel.FATAL;
      case LogLevel.ALL.key:
        return LogLevel.ALL;
      default:
        return LogLevel.OFF;
    }
  }
};
