var GameChatEvent = class extends FlashEvent {
  constructor(t, r, a, s, o, d, c, f, l, b, _ = false, u = false) {
    super(t, _, u);
    this._userId = r;
    this._message = a;
    this._locX = s;
    this._color = o;
    this._figure = d;
    this._gender = c;
    this._name = f;
    this._teamId = l;
    this._notify = b;
  }
  static {
    __name(this, "GameChatEvent");
  }
  static GAME_CHAT = "gce_game_chat";
  get userId() {
    return this._userId;
  }
  get message() {
    return this._message;
  }
  get locX() {
    return this._locX;
  }
  get color() {
    return this._color;
  }
  get figure() {
    return this._figure;
  }
  get gender() {
    return this._gender;
  }
  get name() {
    return this._name;
  }
  get teamId() {
    return this._teamId;
  }
  get notify() {
    return this._notify;
  }
};
