var RoomSessionChatEvent = class RoomSessionChatEvent extends RoomSessionEvent {
  constructor(
    t,
    r,
    a,
    s,
    o = RoomSessionChatEvent.CHAT_TYPE_SPEAK,
    d = 0,
    c = null,
    f = -1,
    l = RoomChatSettings.CHAT_BUBBLE_WIDTH_NO_OVERRIDE,
    b = false,
    _ = null,
    u = -1,
  ) {
    super(t, r, false, false);
    this._userId = a;
    this._text = s;
    this._chatType = o;
    this._style = d;
    this._links = c;
    this._extraParam = f;
    this._chatBubbleWidthOverride = l;
    this._hideUsername = b;
    this._location = _;
    this._re501caddaed1ec = u;
  }
  static {
    __name(this, "RoomSessionChatEvent");
  }
  static CHAT_TYPE_HAND_ITEM_RECEIVED = 5;
  static CHAT_TYPE_MUTE_REMAINING = 10;
  static CHAT_TYPE_PING = 11;
  static CHAT_TYPE_PET_REBREED_FERTILIZE = 8;
  static CHAT_TYPE_PET_SPEED_FERTILIZE = 9;
  static CHAT_TYPE_PETRESPECT = 4;
  static CHAT_TYPE_PETREVIVE = 7;
  static CHAT_TYPE_SPECIAL_SYSTEM = 12;
  static CHAT_TYPE_PETTREAT = 6;
  static CHAT_TYPE_RESPECT = 3;
  static CHAT_TYPE_SHOUT = 2;
  static CHAT_TYPE_SPEAK = 0;
  static CHAT_TYPE_WHISPER = 1;
  static ROOM_SESSION_CHAT_EVENT = "RSCE_CHAT_EVENT";
  static ROOM_SESSION_FLOODCONTROL_EVENT = "RSCE_FLOOD_EVENT";
  get hideUsername() {
    return this._hideUsername;
  }
  get location() {
    return this._location;
  }
  get userId() {
    return this._userId;
  }
  get text() {
    return this._text;
  }
  get chatType() {
    return this._chatType;
  }
  get links() {
    return this._links;
  }
  get extraParam() {
    return this._extraParam;
  }
  get style() {
    return this._style;
  }
  get chatBubbleWidthOverride() {
    return this._chatBubbleWidthOverride;
  }
};
