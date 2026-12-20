var GameStatusData = class {
  static {
    __name(this, "GameStatusData");
  }
  _turn = 0;
  _checksum = 0;
  _gameEvents = new HabboMap();
  constructor(wrapper) {
    this.parse(wrapper);
  }
  get turn() {
    return this._turn;
  }
  get checksum() {
    return this._checksum;
  }
  get events() {
    return this._gameEvents;
  }
  parse(wrapper) {
    this._turn = wrapper.readInteger();
    this._checksum = wrapper.readInteger();
    this._gameEvents = new HabboMap();
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) {
      let count = wrapper.readInteger();
      let turnEvents = [];
      for (let j = 0; j < count; j++) {
        let eventType = wrapper.readInteger();
        let gameEvent = SnowWarGameEventData.create(eventType);
        if (gameEvent) {
          gameEvent.parse(wrapper);
          turnEvents.push(gameEvent);
        }
      }
      this._gameEvents.add(i, turnEvents);
    }
  }
};
