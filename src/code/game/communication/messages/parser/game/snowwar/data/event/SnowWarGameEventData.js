var SnowWarGameEventData = class SnowWarGameEventData {
  static {
    __name(this, "SnowWarGameEventData");
  }
  static CREATE_SNOWBALL = 8;
  static HUMAN_GETS_SNOWBALLS_FROM_MACHINE = 12;
  static HUMAN_LEFT_GAME = 1;
  static HUMAN_STARTS_TO_MAKE_A_SNOWBALL = 7;
  static MACHINE_CREATES_SNOWBALL = 11;
  static NEW_MOVE_TARGET = 2;
  static THROW_SNOWBALL_AT_HUMAN = 3;
  static THROW_SNOWBALL_AT_POSITION = 4;
  static SNOWMAN_WAVE = 13;
  static CREATE_BOT = 14;
  static SNOWMAN_FINISH = 15;
  static _registeredClasses = new Map();
  _id;
  constructor(id) {
    this._id = id;
  }
  get id() {
    return this._id;
  }
  set id(id) {
    this._id = id;
  }
  parse(wrapper) {}
  static register(eventType, eventClass) {
    SnowWarGameEventData._registeredClasses.set(eventType, eventClass);
  }
  static create(eventType) {
    let eventClass = SnowWarGameEventData._registeredClasses.get(eventType);
    return eventClass == null ? null : new eventClass(eventType);
  }
};
