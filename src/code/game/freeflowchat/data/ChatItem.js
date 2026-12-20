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
  constructor(
    roomSessionChatEvent,
    timestamp,
    vector3d = null,
    extraParam = 0,
    forcedScreenLocation = null,
    forcedColor = null,
    forcedFigure = null,
    forcedUserName = null,
  ) {
    this._timestamp = timestamp;
    this._userLocation = vector3d != null ? new Vector3d(vector3d.x, vector3d.y, vector3d.z) : null;
    this._userId = roomSessionChatEvent.userId;
    this._roomId = roomSessionChatEvent.session != null ? roomSessionChatEvent.session.roomId : 1;
    this._text = roomSessionChatEvent.text;
    this._chatType = roomSessionChatEvent.chatType;
    this._style = roomSessionChatEvent.style;
    this._links = Array.isArray(roomSessionChatEvent.links)
      ? roomSessionChatEvent.links.map((link) => (Array.isArray(link) ? [...link] : link))
      : null;
    this._forcedColor = forcedColor;
    this._forcedScreenLocation = forcedScreenLocation;
    this._forcedFigure = forcedFigure;
    this._forcedUserName = forcedUserName;
    this._extraParam = extraParam;
    this._chatBubbleWidthOverride = roomSessionChatEvent.chatBubbleWidthOverride;
    this._re501caddaed1ec = roomSessionChatEvent._re501caddaed1ec;
    this._hideUsername = roomSessionChatEvent.hideUsername || roomSessionChatEvent.userId < 0;
    this._hasCustomLocation = roomSessionChatEvent.location != null;
  }
  get tableTabMarkupEnabled() {
    return this._tableTabMarkupEnabled;
  }
  set tableTabMarkupEnabled(enabled) {
    this._tableTabMarkupEnabled = !!enabled;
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
  set text(text) {
    this._text = text;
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
  set style(style) {
    this._style = style;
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
