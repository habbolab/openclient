var ChatEventHandler = class ChatEventHandler {
  constructor(component) {
    this._component = component;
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
    let component = this._component;
    let userDataByIndex =
      (component?.roomSessionManager?.getSession(e.session.roomId) ?? null)?.userDataManager.getUserDataByIndex(
        e.userId,
      ) ?? null;
    if (userDataByIndex != null && component?.sessionDataManager?.isBlocked(userDataByIndex.webID) === true) return;
    let roomObject =
      component?.roomEngine?.getRoomObject(e.session.roomId, e.userId, RoomObjectCategoryEnum.OBJECT_CATEGORY_USER) ??
      null;
    let o = e.location == null ? null : new Vector3d(e.location.x, e.location.y);
    if (o == null && roomObject != null) {
      o = roomObject.getLocation();
    }
    let timer = getTimer();
    if (timer === this._lastChatTime) {
      this._sameTimeChatCount++;
    } else {
      this._sameTimeChatCount = 0;
    }
    component?.insertChat(new ChatItem(e, timer + this._sameTimeChatCount, o, e.extraParam));
    false;
    this._lastChatTime = timer;
  }, "onRoomChat");
  gameEventHandler = __name((e) => {
    let component = this._component;
    if (component == null) return;
    let r = e.teamId === 1 ? ChatEventHandler.CHAT_STYLE_SNOWWAR_BLUE : ChatEventHandler.CHAT_STYLE_SNOWWAR_RED;
    let roomSessionChatEvent = new RoomSessionChatEvent(
      RoomSessionChatEvent.ROOM_SESSION_CHAT_EVENT,
      null,
      e.userId,
      e.message,
      RoomSessionChatEvent.CHAT_TYPE_SPEAK,
      r,
    );
    component.insertChat(new ChatItem(roomSessionChatEvent, getTimer(), null, 0, e.locX, e.color, e.figure, e.name));
  }, "gameEventHandler");
};
