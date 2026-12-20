var ChatBubbleFactory = class ChatBubbleFactory {
  constructor(component) {
    this._component = component;
    this._chatStyleLibrary = new ChatStyleLibrary(this._component?.assets);
  }
  static {
    __name(this, "ChatBubbleFactory");
  }
  static MAX_DISPOSABLE_BITMAPS = 30;
  static SPECIAL_SYSTEM_TYPE_EXPRESSION_67 = 67;
  _chatStyleLibrary;
  _avatarImageCache = new HabboMap();
  _petImageCache = new HabboMap();
  _avatarColorCache = new HabboMap();
  _petImageIdToFigureString = new HabboMap();
  _disposableBitmaps = [];
  _bubblePool = [];
  dispose() {
    if (!this.disposed) {
      this.clearImageCaches();
      this._chatStyleLibrary?.dispose();
      this._chatStyleLibrary = null;
      this._avatarImageCache.dispose();
      this._petImageCache.dispose();
      this._avatarColorCache.dispose();
      this._petImageIdToFigureString.dispose();
      for (let e of this._bubblePool) e.dispose();
      this._bubblePool = [];
      this._component = null;
    }
  }
  clearImageCaches() {
    this.discardOldBitmaps();
    for (let e of [this._avatarImageCache, this._petImageCache]) {
      for (let t of e.getValues()) t.dispose();
      e.reset();
    }
    this._avatarColorCache.reset();
    this._petImageIdToFigureString.reset();
  }
  get disposed() {
    return this._component == null;
  }
  getNewChatBubble(e, t = false, r) {
    let component = this._component;
    let s = e.forcedFigure != null || e.forcedUserName != null;
    let userDataByIndex =
      (s ? null : component?.roomSessionManager?.getSession(e.roomId))?.userDataManager.getUserDataByIndex(e.userId) ??
      null;
    let c = "";
    if (s) {
      c = e.forcedUserName ?? "";
    } else {
      if (userDataByIndex != null) {
        c = userDataByIndex.name;
      }
    }
    this.applySpecialChatContent(e, c);
    let style = this._chatStyleLibrary?.getStyle(e.style);
    let l = 0;
    let b = style?.iconImage ?? null;
    if (s) {
      if (b == null) {
        b = this.getUserImage(e.forcedFigure);
      }
      if (r != null && e.forcedFigure != null) {
        l = this._avatarColorCache.getValue(e.forcedFigure) ?? 0;
      }
    } else if (userDataByIndex != null) {
      let figure = userDataByIndex.figure;
      if (b == null)
        switch (userDataByIndex.type) {
          case RoomObjectTypeEnum.OBJECT_TYPE_PET: {
            let string =
              (
                component?.roomEngine?.getRoomObject(
                  e.roomId,
                  userDataByIndex.roomObjectId,
                  RoomObjectCategoryEnum.OBJECT_CATEGORY_USER,
                ) ?? null
              )
                ?.getModel()
                ?.getString(RoomObjectVariableEnum.AVATAR_POSTURE) ?? null;
            b = this.getPetImage(figure, 2, true, 32, string);
            break;
          }
          case RoomObjectTypeEnum.OBJECT_TYPE_USER:
            b = this.getUserImage(figure);
            break;
          default:
            break;
        }
      l = this._avatarColorCache.getValue(figure) ?? 0;
    }
    let u = (t ? null : this._bubblePool.pop()) ?? new FreeFlowPooledChatBubble(component);
    let color = style?.textFormat?.color;
    u.chatItem = e;
    u.style = style ?? new BlankStyle();
    u.face = b;
    u.recreate(
      r?.senderName ?? c,
      e.forcedColorValue != null ? Number(e.forcedColorValue) : l,
      r == null && (component?.roomChatBorderLimited ?? false),
      -1,
      r?.width,
    );
    if (style != null && style.textFormat != null && color != null) {
      style.textFormat.color = color;
    }
    return u;
  }
  getNewEmptySpace(e) {
    let blankStyle = new BlankStyle();
    let roomSessionChatEvent = new RoomSessionChatEvent(
      RoomSessionChatEvent.ROOM_SESSION_CHAT_EVENT,
      null,
      -1,
      "",
      RoomSessionChatEvent.CHAT_TYPE_WHISPER,
    );
    let chatItem = new ChatItem(roomSessionChatEvent, getTimer());
    let s = this._bubblePool.pop() ?? new FreeFlowPooledChatBubble(this._component);
    s.chatItem = chatItem;
    s.style = blankStyle;
    s.face = null;
    s.recreate("", 0, false, ChatFlowStage.MOVE_UP_AMOUNT_PIXELS);
    return s;
  }
  getHistoryLineEntry(chatItem) {
    let component = this._component;
    let userDataByIndex =
      (component?.roomSessionManager?.getSession(chatItem.roomId) ?? null)?.userDataManager.getUserDataByIndex(
        chatItem.userId,
      ) ?? null;
    let s = "";
    let o = -1;
    let d = false;
    if (chatItem.forcedFigure != null || chatItem.forcedUserName != null) {
      s = chatItem.forcedUserName ?? "";
    } else {
      if (userDataByIndex != null) {
        s = userDataByIndex.name;
      }
    }
    this.applySpecialChatContent(chatItem, s);
    let style = this._chatStyleLibrary?.getStyle(chatItem.style);
    if (
      userDataByIndex != null &&
      !(style?.isNotification ?? false) &&
      userDataByIndex.type === RoomObjectTypeEnum.OBJECT_TYPE_USER &&
      userDataByIndex.webID > 0 &&
      userDataByIndex.webID !== (component?.sessionDataManager?.userId ?? 0)
    ) {
      o = userDataByIndex.webID;
      d = true;
    }
    if (this.isSystemNotificationChat(chatItem.chatType)) {
      d = false;
    }
    let f = 0;
    let l = style?.iconImage ?? null;
    if (chatItem.forcedFigure != null || chatItem.forcedUserName != null) {
      if (l == null) {
        l = this.getUserImage(chatItem.forcedFigure);
      }
    } else if (userDataByIndex != null) {
      let figure = userDataByIndex.figure;
      if (l == null)
        switch (userDataByIndex.type) {
          case RoomObjectTypeEnum.OBJECT_TYPE_PET: {
            let string =
              (
                component?.roomEngine?.getRoomObject(
                  chatItem.roomId,
                  userDataByIndex.roomObjectId,
                  RoomObjectCategoryEnum.OBJECT_CATEGORY_USER,
                ) ?? null
              )
                ?.getModel()
                ?.getString(RoomObjectVariableEnum.AVATAR_POSTURE) ?? null;
            l = this.getPetImage(figure, 2, false, 32, string);
            break;
          }
          case RoomObjectTypeEnum.OBJECT_TYPE_BOT:
          case RoomObjectTypeEnum.OBJECT_TYPE_RENTABLE_BOT:
          case RoomObjectTypeEnum.OBJECT_TYPE_USER:
            l = this.getUserImage(figure);
            break;
          default:
            break;
        }
      f = this._avatarColorCache.getValue(figure) ?? 0;
    }
    let chatBubble = new ChatBubble(
      chatItem,
      style ?? new BlankStyle(),
      l,
      s,
      chatItem.forcedColorValue != null ? Number(chatItem.forcedColorValue) : f,
      component,
      RoomChatSettings.CHAT_BUBBLE_WIDTH_NORMAL,
    );
    let bitmapData = new BitmapData(chatBubble.width, chatBubble.height, true, 0);
    try {
      chatBubble.drawToBitmap(bitmapData);
      return new ChatHistoryEntryBitmapBubble(chatItem, d, o, s, bitmapData, chatBubble.overlap);
    } finally {
      chatBubble.dispose();
      chatBubble.getPixiContainer().destroy();
      bitmapData.dispose();
    }
  }
  getHistoryRoomChangeEntry(guestRoomData) {
    return new ChatHistoryRoomChangeEntry(guestRoomData, this._component);
  }
  recycle(pooledChatBubble) {
    this._bubblePool.push(pooledChatBubble);
  }
  getUserImage(e) {
    if (e == null) return null;
    let boolean = this._component?.getBoolean("zoom.enabled") ?? false;
    let r = this._avatarImageCache.getValue(e) ?? null;
    if (r == null) {
      let avatarImage = this._component?.avatarRenderManager_?.createAvatarImage(
        e,
        boolean ? AvatarScaleType.LARGE : AvatarScaleType.SMALL,
        null,
        this,
      );
      if (avatarImage != null) {
        r = HabboFaceFocuser.focusUserFace(avatarImage, AvatarSetType.HEAD, 2, boolean ? 0.5 : 1);
        let partColor = avatarImage.getPartColor(AvatarFigurePartType.CHEST);
        avatarImage.dispose();
        if (partColor != null) {
          this._avatarColorCache.add(e, partColor.rgb);
        }
      }
    }
    if (r != null) {
      this._avatarImageCache.add(e, r);
    }
    return r;
  }
  getPetImage(e, t, r, a = 64, s = null) {
    let o = `${e}${s ?? ""}`;
    let d = this._petImageCache.getValue(o) ?? null;
    if (d == null) {
      let petFigureData = new PetFigureData(e);
      let typeId = petFigureData.typeId;
      let l = false;
      if (PetTypeEnum.COW === typeId) {
        l = true;
      }
      let petImage = this._component?.roomEngine?.getPetImage(
        typeId,
        petFigureData.paletteId,
        petFigureData.color,
        new Vector3d(t * 45),
        a,
        this,
        l,
        0,
        petFigureData.customParts,
        s,
      );
      if (petImage != null) {
        d = petImage.data;
        if (petImage.id > 0) {
          this._petImageIdToFigureString.add(petImage.id, petFigureData.figureString);
        }
      }
      this._avatarColorCache.add(e, petFigureData.color);
    }
    if (d != null) {
      this._petImageCache.add(o, d);
    }
    return d;
  }
  imageReady(e, bitmapData) {
    let r = this.disposed ? null : this._petImageIdToFigureString.remove(e);
    if (r != null) {
      this.petImageReady(r);
      this._petImageCache.add(r, bitmapData);
    } else {
      bitmapData.dispose();
    }
  }
  imageFailed(e) {
    if (!this.disposed) {
      this._petImageIdToFigureString.remove(e);
    }
  }
  petImageReady(e) {
    let t = this._petImageCache.remove(e) ?? null;
    if (t != null) {
      this._disposableBitmaps.push(t);
    }
    if (this._disposableBitmaps.length > ChatBubbleFactory.MAX_DISPOSABLE_BITMAPS) {
      this.discardOldBitmaps();
    }
  }
  avatarImageReady(e) {
    if (this.disposed) return;
    let t = this._avatarImageCache.remove(e) ?? null;
    this._avatarColorCache.remove(e);
    if (t != null) {
      this._disposableBitmaps.push(t);
    }
    if (this._disposableBitmaps.length > ChatBubbleFactory.MAX_DISPOSABLE_BITMAPS) {
      this.discardOldBitmaps();
    }
  }
  discardOldBitmaps() {
    for (let e of this._disposableBitmaps) e.dispose();
    this._disposableBitmaps = [];
  }
  get chatStyleLibrary() {
    return this._chatStyleLibrary;
  }
  applySpecialChatContent(chatItem, t) {
    if (chatItem.chatType === RoomSessionChatEvent.CHAT_TYPE_SPECIAL_SYSTEM)
      switch (chatItem.extraParam) {
        case ChatBubbleFactory.SPECIAL_SYSTEM_TYPE_EXPRESSION_67:
          chatItem.text = "<b>6666666...  77777777777777...</b>";
          chatItem.style = SystemChatStyleEnum.GENERIC;
          return;
      }
    if (this._component?.localizations != null) {
      if (chatItem.chatType === RoomSessionChatEvent.CHAT_TYPE_RESPECT) {
        chatItem.text =
          this._component.localizations.getLocalizationWithParams("widgets.chatbubble.respect", "", "username", t) ??
          "";
        return;
      }
      if (chatItem.chatType === RoomSessionChatEvent.CHAT_TYPE_PETRESPECT) {
        chatItem.text =
          this._component.localizations.getLocalizationWithParams("widget.chatbubble.petrespect", "", "petname", t) ??
          "";
        return;
      }
      if (chatItem.chatType === RoomSessionChatEvent.CHAT_TYPE_PETTREAT) {
        chatItem.text =
          this._component.localizations.getLocalizationWithParams("widget.chatbubble.pettreat", "", "petname", t) ?? "";
        return;
      }
      if (chatItem.chatType === RoomSessionChatEvent.CHAT_TYPE_PING) {
        chatItem.text = chatItem.extraParam >= 0 ? `Ping: ${chatItem.extraParam} ms` : "Ping: measuring...";
        return;
      }
      if (chatItem.chatType === RoomSessionChatEvent.CHAT_TYPE_HAND_ITEM_RECEIVED) {
        let r = "widget.chatbubble.handitem";
        let localization =
          this._component.localizations.getLocalization(
            `handitem${chatItem.extraParam}`,
            `handitem${chatItem.extraParam}`,
          ) ?? "";
        this._component.localizations.registerParameter(r, "username", t);
        this._component.localizations.registerParameter(r, "handitem", localization);
        chatItem.text = this._component.localizations.getLocalizationRaw(r)?.value ?? "";
        chatItem.style = SystemChatStyleEnum.GENERIC;
        return;
      }
      if (chatItem.chatType === RoomSessionChatEvent.CHAT_TYPE_MUTE_REMAINING) {
        let r = "widget.chatbubble.mutetime";
        let a = String(chatItem.extraParam % 60);
        let s = String(chatItem.extraParam > 0 ? Math.floor((chatItem.extraParam % 3600) / 60) : 0);
        let o = String(chatItem.extraParam > 0 ? Math.floor(chatItem.extraParam / 3600) : 0);
        this._component.localizations.registerParameter(r, "hours", o);
        this._component.localizations.registerParameter(r, "minutes", s);
        this._component.localizations.registerParameter(r, "seconds", a);
        chatItem.text = this._component.localizations.getLocalizationRaw(r)?.value ?? "";
        chatItem.style = SystemChatStyleEnum.GENERIC;
        return;
      }
      if (
        chatItem.chatType === RoomSessionChatEvent.CHAT_TYPE_PETREVIVE ||
        chatItem.chatType === RoomSessionChatEvent.CHAT_TYPE_PET_REBREED_FERTILIZE ||
        chatItem.chatType === RoomSessionChatEvent.CHAT_TYPE_PET_SPEED_FERTILIZE
      ) {
        let r = "widget.chatbubble.petrevived";
        if (chatItem.chatType === RoomSessionChatEvent.CHAT_TYPE_PET_REBREED_FERTILIZE) {
          r = "widget.chatbubble.petrefertilized";
        } else {
          if (chatItem.chatType === RoomSessionChatEvent.CHAT_TYPE_PET_SPEED_FERTILIZE) {
            r = "widget.chatbubble.petspeedfertilized";
          }
        }
        this._component.localizations.registerParameter(r, "petName", t);
        this._component.localizations.registerParameter(
          r,
          "userName",
          this.resolveRoomUserName(chatItem.roomId, chatItem.extraParam),
        );
        chatItem.text = this._component.localizations.getLocalizationRaw(r)?.value ?? "";
        chatItem.style = SystemChatStyleEnum.GENERIC;
      }
    }
  }
  isSystemNotificationChat(e) {
    switch (e) {
      case RoomSessionChatEvent.CHAT_TYPE_RESPECT:
      case RoomSessionChatEvent.CHAT_TYPE_PETRESPECT:
      case RoomSessionChatEvent.CHAT_TYPE_PETTREAT:
      case RoomSessionChatEvent.CHAT_TYPE_HAND_ITEM_RECEIVED:
      case RoomSessionChatEvent.CHAT_TYPE_MUTE_REMAINING:
      case RoomSessionChatEvent.CHAT_TYPE_PETREVIVE:
      case RoomSessionChatEvent.CHAT_TYPE_PET_REBREED_FERTILIZE:
      case RoomSessionChatEvent.CHAT_TYPE_PET_SPEED_FERTILIZE:
      case RoomSessionChatEvent.CHAT_TYPE_SPECIAL_SYSTEM:
        return true;
      default:
        return false;
    }
  }
  resolveRoomUserName(e, t) {
    let roomObject =
      this._component?.roomEngine?.getRoomObject(e, t, RoomObjectCategoryEnum.OBJECT_CATEGORY_USER) ?? null;
    return roomObject == null
      ? ""
      : ((
          this._component?.roomSessionManager?.getSession(e)?.userDataManager.getUserDataByIndex(roomObject.getId()) ??
          null
        )?.name ?? "");
  }
};
