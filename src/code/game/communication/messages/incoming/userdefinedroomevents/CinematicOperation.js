var CinematicOperation = class {
  static {
    __name(this, "CinematicOperation");
  }
  constructor(actionCode, params, text = null) {
    this.actionCode = actionCode;
    this.params = params;
    this.text = text;
  }
  static _r14bd52e01f604d = 76;
  static STOP = 70;
  static _r89239025ad1aef = 71;
  static MOVE = 72;
  static _rf747ba81aa6797 = 73;
  static ZOOM = 74;
  static FX = 75;
  static _r0616d1e3f7fa63 = 79;
  static _r09ec78b0dfbc01 = 80;
  static _r2c0dba6b999425 = 86;
  getInt(index) {
    return (this.params[index] ?? 0) | 0;
  }
  getBoolean(index) {
    return this.params[index] === 1;
  }
};
