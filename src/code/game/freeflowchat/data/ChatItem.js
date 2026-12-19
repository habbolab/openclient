var ChatItem = class {
  static {
    __name(this, "ChatItem");
  }
  _timestamp = 0;
  _userId = 0;
  _roomId = 0;
  _text = "";
  _chatType = RoomSessionChatEvent.CHAT_TYPE_SPEAK;
  _links = null;
  _style = 0;
  _userLocation = null;
  _forcedColor = null;
  _forcedScreenLocation = null;
  _forcedFigure = null;
  _forcedUserName = null;
  _extraParam = 0;
  _chatBubbleWidthOverride;
  _re501caddaed1ec;
  _tableTabMarkupEnabled = false;
  _hideUsername;
  _hasCustomLocation;
  constructor(e, t, r = null, a = 0, s = null, o = null, d = null, c = null) {
    this._timestamp = t;
    this._userLocation = r != null ? new Vector3d(r.x, r.y, r.z) : null;
    this._userId = e.userId;
    this._roomId = e.session != null ? e.session.roomId : 1;
    this._text = e.text;
    this._chatType = e.chatType;
    this._style = e.style;
    this._links = Array.isArray(e.links) ? e.links.map((f) => (Array.isArray(f) ? [...f] : f)) : null;
    this._forcedColor = o;
    this._forcedScreenLocation = s;
    this._forcedFigure = d;
    this._forcedUserName = c;
    this._extraParam = a;
    this._chatBubbleWidthOverride = e.chatBubbleWidthOverride;
    this._re501caddaed1ec = e._re501caddaed1ec;
    this._hideUsername = e.hideUsername || e.userId < 0;
    this._hasCustomLocation = e.location != null;
  }
  get tableTabMarkupEnabled() {
    return this._tableTabMarkupEnabled;
  }
  set tableTabMarkupEnabled(e) {
    this._tableTabMarkupEnabled = !!e;
  }
  get hideUsername() {
    return this._hideUsername;
  }
  get userLocation() {
    return this._hasCustomLocation;
  }
  get userId() {
    return this._userId;
  }
  get roomId() {
    return this._roomId;
  }
  get text() {
    return this._text;
  }
  set text(e) {
    this._text = e;
  }
  get chatType() {
    return this._chatType;
  }
  get links() {
    return this._links;
  }
  get style() {
    return this._style;
  }
  set style(e) {
    this._style = e;
  }
  get timeStamp() {
    return this._timestamp;
  }
  get forcedColor() {
    return this._userLocation;
  }
  get forcedColorValue() {
    return this._forcedColor;
  }
  get forcedScreenLocation() {
    return this._forcedScreenLocation;
  }
  get forcedFigure() {
    return this._forcedFigure;
  }
  get forcedUserName() {
    return this._forcedUserName;
  }
  get extraParam() {
    return this._extraParam;
  }
  get chatBubbleWidthOverride() {
    return this._chatBubbleWidthOverride;
  }
};
