var RoomChatHandler = class extends BaseHandler {
  static {
    __name(this, "RoomChatHandler");
  }
  constructor(connection, roomHandlerListener) {
    super(connection, roomHandlerListener);
    connection.addMessageEvent(new ChatMessageEvent((event) => this.onRoomChat(event)));
    connection.addMessageEvent(new WhisperMessageEvent((event) => this.onRoomWhisper(event)));
    connection.addMessageEvent(new ShoutMessageEvent((event) => this.onRoomShout(event)));
    connection.addMessageEvent(new SpecialSystemChatMessageEvent((event) => this.onSpecialSystemChat(event)));
    connection.addMessageEvent(new RespectNotificationMessageEvent((event) => this.onRespectNotification(event)));
    connection.addMessageEvent(new PetRespectNotificationEvent((event) => this.onPetRespectNotification(event)));
    connection.addMessageEvent(
      new PetSupplementedNotificationEvent((event) => this.onPetSupplementedNotification(event)),
    );
    connection.addMessageEvent(new FloodControlMessageEvent((event) => this.handleFloodControl(event)));
    connection.addMessageEvent(new HandItemReceivedMessageEvent((event) => this.onHandItemNotification(event)));
    connection.addMessageEvent(new RemainingMutePeriodEvent((event) => this.onRemainingMutePeriod(event)));
  }
  getSession() {
    return this.listener?.getSession(this._sessionRoomId) ?? null;
  }
  onRoomChat(messageEvent) {
    let parser = messageEvent?.getParser();
    let session = this.getSession();
    if (!(parser == null || session == null)) {
      if (parser.trackingId !== -1) {
        session.receivedChatWithTrackingId(parser.trackingId);
      }
      this.dispatch(
        new RoomSessionChatEvent(
          RoomSessionChatEvent.ROOM_SESSION_CHAT_EVENT,
          session,
          parser.userId,
          parser.text,
          RoomSessionChatEvent.CHAT_TYPE_SPEAK,
          parser.styleId,
          parser.links,
          -1,
          parser.chatBubbleWidthOverride,
          parser.hideUsername,
          parser.location,
          parser.speechVisibility,
        ),
      );
    }
  }
  onSpecialSystemChat(messageEvent) {
    let parser = messageEvent.getParser();
    let session = this.getSession();
    if (parser == null || session == null) return;
    let userDataByIndex = session.userDataManager.getUserDataByIndex(parser.userIndex);
    if (userDataByIndex != null) {
      this.dispatch(
        new RoomSessionChatEvent(
          RoomSessionChatEvent.ROOM_SESSION_CHAT_EVENT,
          session,
          userDataByIndex.roomObjectId,
          "",
          RoomSessionChatEvent.CHAT_TYPE_SPECIAL_SYSTEM,
          SystemChatStyleEnum.GENERIC,
          null,
          parser.specialSystemType,
        ),
      );
    }
  }
  onRespectNotification(messageEvent) {
    let session = this.getSession();
    if (session == null) return;
    let userData = session.userDataManager.getUserData(messageEvent.userId);
    if (userData != null) {
      this.dispatch(
        new RoomSessionChatEvent(
          RoomSessionChatEvent.ROOM_SESSION_CHAT_EVENT,
          session,
          userData.roomObjectId,
          "",
          RoomSessionChatEvent.CHAT_TYPE_RESPECT,
          SystemChatStyleEnum.GENERIC,
        ),
      );
    }
  }
  onPetRespectNotification(petRespectNotificationEvent) {
    let parser = petRespectNotificationEvent.getParser();
    let session = this.getSession();
    if (parser == null || session == null) return;
    let petData = parser.petData;
    if (petData == null) return;
    let petUserData = session.userDataManager.getPetUserData(petData.id);
    if (petUserData == null) return;
    let chatType = RoomSessionChatEvent.CHAT_TYPE_PETRESPECT;
    if (parser.isTreat()) {
      chatType = RoomSessionChatEvent.CHAT_TYPE_PETTREAT;
    }
    this.dispatch(
      new RoomSessionChatEvent(
        RoomSessionChatEvent.ROOM_SESSION_CHAT_EVENT,
        session,
        petUserData.roomObjectId,
        "",
        chatType,
        SystemChatStyleEnum.GENERIC,
      ),
    );
  }
  onPetSupplementedNotification(petSupplementedNotificationEvent) {
    let parser = petSupplementedNotificationEvent.getParser();
    let session = this.getSession();
    if (parser == null || session == null) return;
    let petUserData = session.userDataManager.getPetUserData(parser.petId);
    if (petUserData == null) return;
    let chatType = RoomSessionChatEvent.CHAT_TYPE_PETREVIVE;
    switch (parser.supplementType) {
      case PetSupplementTypeEnum.REVIVE:
        chatType = RoomSessionChatEvent.CHAT_TYPE_PETREVIVE;
        break;
      case PetSupplementTypeEnum.REBREED_FERTILIZER:
        chatType = RoomSessionChatEvent.CHAT_TYPE_PET_REBREED_FERTILIZE;
        break;
      case PetSupplementTypeEnum.SPEED_FERTILIZER:
        chatType = RoomSessionChatEvent.CHAT_TYPE_PET_SPEED_FERTILIZE;
        break;
    }
    let userRoomObjectId = -1;
    let userData = session.userDataManager.getUserData(parser.userId);
    if (userData != null) {
      userRoomObjectId = userData.roomObjectId;
    }
    this.dispatch(
      new RoomSessionChatEvent(
        RoomSessionChatEvent.ROOM_SESSION_CHAT_EVENT,
        session,
        petUserData.roomObjectId,
        "",
        chatType,
        SystemChatStyleEnum.GENERIC,
        null,
        userRoomObjectId,
      ),
    );
  }
  onHandItemNotification(handItemReceivedMessageEvent) {
    let session = this.getSession();
    if (session != null) {
      this.dispatch(
        new RoomSessionChatEvent(
          RoomSessionChatEvent.ROOM_SESSION_CHAT_EVENT,
          session,
          handItemReceivedMessageEvent.giverUserId,
          "",
          RoomSessionChatEvent.CHAT_TYPE_HAND_ITEM_RECEIVED,
          SystemChatStyleEnum.GENERIC,
          null,
          handItemReceivedMessageEvent.handItemType,
        ),
      );
    }
  }
  onRemainingMutePeriod(remainingMutePeriodEvent) {
    let session = this.getSession();
    if (session != null) {
      this.dispatch(
        new RoomSessionChatEvent(
          RoomSessionChatEvent.ROOM_SESSION_CHAT_EVENT,
          session,
          session.ownUserRoomId,
          "",
          RoomSessionChatEvent.CHAT_TYPE_MUTE_REMAINING,
          SystemChatStyleEnum.GENERIC,
          null,
          remainingMutePeriodEvent.secondsRemaining,
        ),
      );
    }
  }
  onRoomWhisper(messageEvent) {
    this.dispatchChatEvent(messageEvent, RoomSessionChatEvent.CHAT_TYPE_WHISPER);
  }
  onRoomShout(messageEvent) {
    this.dispatchChatEvent(messageEvent, RoomSessionChatEvent.CHAT_TYPE_SHOUT);
  }
  dispatchChatEvent(messageEvent, chatType) {
    let parser = messageEvent.getParser();
    let session = this.getSession();
    if (!(parser == null || session == null)) {
      this.dispatch(
        new RoomSessionChatEvent(
          RoomSessionChatEvent.ROOM_SESSION_CHAT_EVENT,
          session,
          parser.userId,
          parser.text,
          chatType,
          parser.styleId,
          parser.links,
          -1,
          parser.chatBubbleWidthOverride,
          parser.hideUsername,
          parser.location,
          parser.speechVisibility,
        ),
      );
    }
  }
  handleFloodControl(event) {
    let parser = ClassUtils.asType(event, FloodControlMessageEvent)?.getParser() ?? null;
    let session = this.getSession();
    if (!(parser == null || session == null)) {
      this.dispatch(
        new RoomSessionChatEvent(
          RoomSessionChatEvent.ROOM_SESSION_FLOODCONTROL_EVENT,
          session,
          -1,
          `${parser.seconds}`,
        ),
      );
    }
  }
};
