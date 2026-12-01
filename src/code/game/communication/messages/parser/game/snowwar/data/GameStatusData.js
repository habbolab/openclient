var GameStatusData = class {
  static {
    __name(this, "GameStatusData");
  }
  _turn = 0;
  _checksum = 0;
  _gameEvents = new HabboMap();
  constructor(e) {
    this.parse(e);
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
  parse(e) {
    this._turn = e.readInteger();
    this._checksum = e.readInteger();
    this._gameEvents = new HabboMap();
    let t = e.readInteger();
    for (let r = 0; r < t; r++) {
      let a = e.readInteger();
      let s = [];
      for (let o = 0; o < a; o++) {
        let d = e.readInteger();
        let c = SnowWarGameEventData.create(d);
        if (c) {
          c.parse(e);
          s.push(c);
        }
      }
      this._gameEvents.add(r, s);
    }
  }
};
