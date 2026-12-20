var GameChatEvent = class extends FlashEvent {
  constructor(
    type,
    userId,
    message,
    locX,
    color,
    figure,
    gender,
    name,
    teamId,
    notify,
    bubbles = false,
    cancelable = false,
  ) {
    super(type, bubbles, cancelable);
    this._userId = userId;
    this._message = message;
    this._locX = locX;
    this._color = color;
    this._figure = figure;
    this._gender = gender;
    this._name = name;
    this._teamId = teamId;
    this._notify = notify;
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
