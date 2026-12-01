var ChatEventHandler = class ChatEventHandler {
  constructor(e) {
    this._component = e;
    this._component?.roomSessionManager?.events.addEventListener?.(
      RoomSessionChatEvent.ROOM_SESSION_CHAT_EVENT,
      this.onRoomChat,
    );
    if (this._component?.gameManager != null) {
      this._component.gameManager.events.addEventListener?.(GameChatEvent.GAME_CHAT, this.gameEventHandler);
    }
  }
  static {
    __name(this, "ChatEventHandler");
  }
  static CHAT_STYLE_SNOWWAR_RED = 120;
  static CHAT_STYLE_SNOWWAR_BLUE = 121;
  _lastChatTime = 0;
  _sameTimeChatCount = 0;
  dispose() {
    if (!this.disposed) {
      this._component?.roomSessionManager?.events.removeEventListener?.(
        RoomSessionChatEvent.ROOM_SESSION_CHAT_EVENT,
        this.onRoomChat,
      );
      this._component?.gameManager?.events.removeEventListener?.(GameChatEvent.GAME_CHAT, this.gameEventHandler);
      this._component = null;
    }
  }
  get disposed() {
    return this._component == null;
  }
  onRoomChat = __name((e) => {
    let t = this._component;
    let a =
      (t?.roomSessionManager?.getSession(e.session.roomId) ?? null)?.userDataManager.getUserDataByIndex(e.userId) ??
      null;
    if (a != null && t?.sessionDataManager?.isBlocked(a.webID) === true) return;
    let s =
      t?.roomEngine?.getRoomObject(e.session.roomId, e.userId, RoomObjectCategoryEnum.OBJECT_CATEGORY_USER) ?? null;
    let o = e.location == null ? null : new Vector3d(e.location.x, e.location.y);
    if (o == null && s != null) {
      o = s.getLocation();
    }
    let d = getTimer();
    if (d === this._lastChatTime) {
      this._sameTimeChatCount++;
    } else {
      this._sameTimeChatCount = 0;
    }
    t?.insertChat(new ChatItem(e, d + this._sameTimeChatCount, o, e.extraParam));
    false;
    this._lastChatTime = d;
  }, "onRoomChat");
  gameEventHandler = __name((e) => {
    let t = this._component;
    if (t == null) return;
    let r = e.teamId === 1 ? ChatEventHandler.CHAT_STYLE_SNOWWAR_BLUE : ChatEventHandler.CHAT_STYLE_SNOWWAR_RED;
    let a = new RoomSessionChatEvent(
      RoomSessionChatEvent.ROOM_SESSION_CHAT_EVENT,
      null,
      e.userId,
      e.message,
      RoomSessionChatEvent.CHAT_TYPE_SPEAK,
      r,
    );
    t.insertChat(new ChatItem(a, getTimer(), null, 0, e.locX, e.color, e.figure, e.name));
  }, "gameEventHandler");
};
