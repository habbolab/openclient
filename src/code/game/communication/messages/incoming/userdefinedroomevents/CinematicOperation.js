var CinematicOperation = class {
  static {
    __name(this, "CinematicOperation");
  }
  constructor(actionCode, params, text = null) {
    this.actionCode = actionCode;
    this.params = params;
    this.text = text;
  }
  static CINEMATIC_OPERATION_START = 76;
  static STOP = 70;
  static CINEMATIC_OPERATION_SHAKE = 71;
  static MOVE = 72;
  static CINEMATIC_OPERATION_FOLLOW = 73;
  static ZOOM = 74;
  static FX = 75;
  static CINEMATIC_OPERATION_DARKNESS = 79;
  static CINEMATIC_OPERATION_SHOW_SPEECH = 80;
  static CINEMATIC_OPERATION_HIDE_SPEECH = 86;
  getInt(index) {
    return (this.params[index] ?? 0) | 0;
  }
  getBoolean(index) {
    return this.params[index] === 1;
  }
};
