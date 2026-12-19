var RoomChatHandler = class extends BaseHandler {
  static {
    __name(this, "RoomChatHandler");
  }
  constructor(e, t) {
    super(e, t);
    e.addMessageEvent(new ChatMessageEvent((r) => this.onRoomChat(r)));
    e.addMessageEvent(new WhisperMessageEvent((r) => this.onRoomWhisper(r)));
    e.addMessageEvent(new ShoutMessageEvent((r) => this.onRoomShout(r)));
    e.addMessageEvent(new SpecialSystemChatMessageEvent((r) => this.onSpecialSystemChat(r)));
    e.addMessageEvent(new RespectNotificationMessageEvent((r) => this.onRespectNotification(r)));
    e.addMessageEvent(new PetRespectNotificationEvent((r) => this.onPetRespectNotification(r)));
    e.addMessageEvent(new PetSupplementedNotificationEvent((r) => this.onPetSupplementedNotification(r)));
    e.addMessageEvent(new FloodControlMessageEvent((r) => this.handleFloodControl(r)));
    e.addMessageEvent(new HandItemReceivedMessageEvent((r) => this.onHandItemNotification(r)));
    e.addMessageEvent(new RemainingMutePeriodEvent((r) => this.onRemainingMutePeriod(r)));
  }
  getSession() {
    return this.listener?.getSession(this._sessionRoomId) ?? null;
  }
  onRoomChat(e) {
    let r = e?.getParser();
    let a = this.getSession();
    if (!(r == null || a == null)) {
      if (r.trackingId !== -1) {
        a.receivedChatWithTrackingId(r.trackingId);
      }
      this.dispatch(
        new RoomSessionChatEvent(
          RoomSessionChatEvent.ROOM_SESSION_CHAT_EVENT,
          a,
          r.userId,
          r.text,
          RoomSessionChatEvent.CHAT_TYPE_SPEAK,
          r.styleId,
          r.links,
          -1,
          r.chatBubbleWidthOverride,
          r.hideUsername,
          r.location,
          r._re501caddaed1ec,
        ),
      );
    }
  }
  onSpecialSystemChat(e) {
    let t = e.getParser();
    let r = this.getSession();
    if (t == null || r == null) return;
    let a = r.userDataManager.getUserDataByIndex(t.userIndex);
    if (a != null) {
      this.dispatch(
        new RoomSessionChatEvent(
          RoomSessionChatEvent.ROOM_SESSION_CHAT_EVENT,
          r,
          a.roomObjectId,
          "",
          RoomSessionChatEvent.CHAT_TYPE_SPECIAL_SYSTEM,
          SystemChatStyleEnum.GENERIC,
          null,
          t.specialSystemType,
        ),
      );
    }
  }
  onRespectNotification(e) {
    let t = this.getSession();
    if (t == null) return;
    let r = t.userDataManager.getUserData(e.userId);
    if (r != null) {
      this.dispatch(
        new RoomSessionChatEvent(
          RoomSessionChatEvent.ROOM_SESSION_CHAT_EVENT,
          t,
          r.roomObjectId,
          "",
          RoomSessionChatEvent.CHAT_TYPE_RESPECT,
          SystemChatStyleEnum.GENERIC,
        ),
      );
    }
  }
  onPetRespectNotification(e) {
    let t = e.getParser();
    let r = this.getSession();
    if (t == null || r == null) return;
    let a = t.petData;
    if (a == null) return;
    let s = r.userDataManager.getPetUserData(a.id);
    if (s == null) return;
    let o = RoomSessionChatEvent.CHAT_TYPE_PETRESPECT;
    if (t.isTreat()) {
      o = RoomSessionChatEvent.CHAT_TYPE_PETTREAT;
    }
    this.dispatch(
      new RoomSessionChatEvent(
        RoomSessionChatEvent.ROOM_SESSION_CHAT_EVENT,
        r,
        s.roomObjectId,
        "",
        o,
        SystemChatStyleEnum.GENERIC,
      ),
    );
  }
  onPetSupplementedNotification(e) {
    let t = e.getParser();
    let r = this.getSession();
    if (t == null || r == null) return;
    let a = r.userDataManager.getPetUserData(t.petId);
    if (a == null) return;
    let s = RoomSessionChatEvent.CHAT_TYPE_PETREVIVE;
    switch (t.supplementType) {
      case PetSupplementTypeEnum.REVIVE:
        s = RoomSessionChatEvent.CHAT_TYPE_PETREVIVE;
        break;
      case PetSupplementTypeEnum.REBREED_FERTILIZER:
        s = RoomSessionChatEvent.CHAT_TYPE_PET_REBREED_FERTILIZE;
        break;
      case PetSupplementTypeEnum.SPEED_FERTILIZER:
        s = RoomSessionChatEvent.CHAT_TYPE_PET_SPEED_FERTILIZE;
        break;
    }
    let o = -1;
    let d = r.userDataManager.getUserData(t.userId);
    if (d != null) {
      o = d.roomObjectId;
    }
    this.dispatch(
      new RoomSessionChatEvent(
        RoomSessionChatEvent.ROOM_SESSION_CHAT_EVENT,
        r,
        a.roomObjectId,
        "",
        s,
        SystemChatStyleEnum.GENERIC,
        null,
        o,
      ),
    );
  }
  onHandItemNotification(e) {
    let t = this.getSession();
    if (t != null) {
      this.dispatch(
        new RoomSessionChatEvent(
          RoomSessionChatEvent.ROOM_SESSION_CHAT_EVENT,
          t,
          e.giverUserId,
          "",
          RoomSessionChatEvent.CHAT_TYPE_HAND_ITEM_RECEIVED,
          SystemChatStyleEnum.GENERIC,
          null,
          e.handItemType,
        ),
      );
    }
  }
  onRemainingMutePeriod(e) {
    let t = this.getSession();
    if (t != null) {
      this.dispatch(
        new RoomSessionChatEvent(
          RoomSessionChatEvent.ROOM_SESSION_CHAT_EVENT,
          t,
          t.ownUserRoomId,
          "",
          RoomSessionChatEvent.CHAT_TYPE_MUTE_REMAINING,
          SystemChatStyleEnum.GENERIC,
          null,
          e.secondsRemaining,
        ),
      );
    }
  }
  onRoomWhisper(e) {
    this.dispatchChatEvent(e, RoomSessionChatEvent.CHAT_TYPE_WHISPER);
  }
  onRoomShout(e) {
    this.dispatchChatEvent(e, RoomSessionChatEvent.CHAT_TYPE_SHOUT);
  }
  dispatchChatEvent(e, t) {
    let r = e.getParser();
    let a = this.getSession();
    if (!(r == null || a == null)) {
      this.dispatch(
        new RoomSessionChatEvent(
          RoomSessionChatEvent.ROOM_SESSION_CHAT_EVENT,
          a,
          r.userId,
          r.text,
          t,
          r.styleId,
          r.links,
          -1,
          r.chatBubbleWidthOverride,
          r.hideUsername,
          r.location,
          r._re501caddaed1ec,
        ),
      );
    }
  }
  handleFloodControl(e) {
    let r = ClassUtils.asType(e, FloodControlMessageEvent)?.getParser() ?? null;
    let a = this.getSession();
    if (!(r == null || a == null)) {
      this.dispatch(
        new RoomSessionChatEvent(RoomSessionChatEvent.ROOM_SESSION_FLOODCONTROL_EVENT, a, -1, `${r.seconds}`),
      );
    }
  }
};
