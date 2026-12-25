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
      for (let bubble of this._bubblePool) bubble.dispose();
      this._bubblePool = [];
      this._component = null;
    }
  }
  clearImageCaches() {
    this.discardOldBitmaps();
    for (let imageCache of [this._avatarImageCache, this._petImageCache]) {
      for (let image of imageCache.getValues()) image.dispose();
      imageCache.reset();
    }
    this._avatarColorCache.reset();
    this._petImageIdToFigureString.reset();
  }
  get disposed() {
    return this._component == null;
  }
  getNewChatBubble(chatItem, skipPool = false, overrides) {
    let component = this._component;
    let hasForcedIdentity = chatItem.forcedFigure != null || chatItem.forcedUserName != null;
    let userDataByIndex =
      (hasForcedIdentity
        ? null
        : component?.roomSessionManager?.getSession(chatItem.roomId)
      )?.userDataManager.getUserDataByIndex(chatItem.userId) ?? null;
    let senderName = "";
    if (hasForcedIdentity) {
      senderName = chatItem.forcedUserName ?? "";
    } else {
      if (userDataByIndex != null) {
        senderName = userDataByIndex.name;
      }
    }
    this.applySpecialChatContent(chatItem, senderName);
    let style = this._chatStyleLibrary?.getStyle(chatItem.style);
    let colorValue = 0;
    let faceImage = style?.iconImage ?? null;
    if (hasForcedIdentity) {
      if (faceImage == null) {
        faceImage = this.getUserImage(chatItem.forcedFigure);
      }
      if (overrides != null && chatItem.forcedFigure != null) {
        colorValue = this._avatarColorCache.getValue(chatItem.forcedFigure) ?? 0;
      }
    } else if (userDataByIndex != null) {
      let figure = userDataByIndex.figure;
      if (faceImage == null)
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
            faceImage = this.getPetImage(figure, 2, true, 32, string);
            break;
          }
          case RoomObjectTypeEnum.OBJECT_TYPE_USER:
            faceImage = this.getUserImage(figure);
            break;
          default:
            break;
        }
      colorValue = this._avatarColorCache.getValue(figure) ?? 0;
    }
    let bubble = (skipPool ? null : this._bubblePool.pop()) ?? new FreeFlowPooledChatBubble(component);
    let color = style?.textFormat?.color;
    bubble.chatItem = chatItem;
    bubble.style = style ?? new BlankStyle();
    bubble.face = faceImage;
    bubble.recreate(
      overrides?.senderName ?? senderName,
      chatItem.forcedColorValue != null ? Number(chatItem.forcedColorValue) : colorValue,
      overrides == null && (component?.roomChatBorderLimited ?? false),
      -1,
      overrides?.width,
    );
    if (style != null && style.textFormat != null && color != null) {
      style.textFormat.color = color;
    }
    return bubble;
  }
  getNewEmptySpace(moveUpAmount) {
    let blankStyle = new BlankStyle();
    let roomSessionChatEvent = new RoomSessionChatEvent(
      RoomSessionChatEvent.ROOM_SESSION_CHAT_EVENT,
      null,
      -1,
      "",
      RoomSessionChatEvent.CHAT_TYPE_WHISPER,
    );
    let chatItem = new ChatItem(roomSessionChatEvent, getTimer());
    let bubble = this._bubblePool.pop() ?? new FreeFlowPooledChatBubble(this._component);
    bubble.chatItem = chatItem;
    bubble.style = blankStyle;
    bubble.face = null;
    bubble.recreate("", 0, false, ChatFlowStage.MOVE_UP_AMOUNT_PIXELS);
    return bubble;
  }
  getHistoryLineEntry(chatItem) {
    let component = this._component;
    let userDataByIndex =
      (component?.roomSessionManager?.getSession(chatItem.roomId) ?? null)?.userDataManager.getUserDataByIndex(
        chatItem.userId,
      ) ?? null;
    let senderName = "";
    let userWebId = -1;
    let canIgnore = false;
    if (chatItem.forcedFigure != null || chatItem.forcedUserName != null) {
      senderName = chatItem.forcedUserName ?? "";
    } else {
      if (userDataByIndex != null) {
        senderName = userDataByIndex.name;
      }
    }
    this.applySpecialChatContent(chatItem, senderName);
    let style = this._chatStyleLibrary?.getStyle(chatItem.style);
    if (
      userDataByIndex != null &&
      !(style?.isNotification ?? false) &&
      userDataByIndex.type === RoomObjectTypeEnum.OBJECT_TYPE_USER &&
      userDataByIndex.webID > 0 &&
      userDataByIndex.webID !== (component?.sessionDataManager?.userId ?? 0)
    ) {
      userWebId = userDataByIndex.webID;
      canIgnore = true;
    }
    if (this.isSystemNotificationChat(chatItem.chatType)) {
      canIgnore = false;
    }
    let colorValue = 0;
    let faceImage = style?.iconImage ?? null;
    if (chatItem.forcedFigure != null || chatItem.forcedUserName != null) {
      if (faceImage == null) {
        faceImage = this.getUserImage(chatItem.forcedFigure);
      }
    } else if (userDataByIndex != null) {
      let figure = userDataByIndex.figure;
      if (faceImage == null)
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
            faceImage = this.getPetImage(figure, 2, false, 32, string);
            break;
          }
          case RoomObjectTypeEnum.OBJECT_TYPE_BOT:
          case RoomObjectTypeEnum.OBJECT_TYPE_RENTABLE_BOT:
          case RoomObjectTypeEnum.OBJECT_TYPE_USER:
            faceImage = this.getUserImage(figure);
            break;
          default:
            break;
        }
      colorValue = this._avatarColorCache.getValue(figure) ?? 0;
    }
    let chatBubble = new ChatBubble(
      chatItem,
      style ?? new BlankStyle(),
      faceImage,
      senderName,
      chatItem.forcedColorValue != null ? Number(chatItem.forcedColorValue) : colorValue,
      component,
      RoomChatSettings.CHAT_BUBBLE_WIDTH_NORMAL,
    );
    let bitmapData = new BitmapData(chatBubble.width, chatBubble.height, true, 0);
    try {
      chatBubble.drawToBitmap(bitmapData);
      return new ChatHistoryEntryBitmapBubble(
        chatItem,
        canIgnore,
        userWebId,
        senderName,
        bitmapData,
        chatBubble.overlap,
      );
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
  getUserImage(figure) {
    if (figure == null) return null;
    let boolean = this._component?.getBoolean("zoom.enabled") ?? false;
    let faceImage = this._avatarImageCache.getValue(figure) ?? null;
    if (faceImage == null) {
      let avatarImage = this._component?.avatarRenderManager_?.createAvatarImage(
        figure,
        boolean ? AvatarScaleType.LARGE : AvatarScaleType.SMALL,
        null,
        this,
      );
      if (avatarImage != null) {
        faceImage = HabboFaceFocuser.focusUserFace(avatarImage, AvatarSetType.HEAD, 2, boolean ? 0.5 : 1);
        let partColor = avatarImage.getPartColor(AvatarFigurePartType.CHEST);
        avatarImage.dispose();
        if (partColor != null) {
          this._avatarColorCache.add(figure, partColor.rgb);
        }
      }
    }
    if (faceImage != null) {
      this._avatarImageCache.add(figure, faceImage);
    }
    return faceImage;
  }
  getPetImage(figure, direction, unused, size = 64, posture = null) {
    let cacheKey = `${figure}${posture ?? ""}`;
    let image = this._petImageCache.getValue(cacheKey) ?? null;
    if (image == null) {
      let petFigureData = new PetFigureData(figure);
      let typeId = petFigureData.typeId;
      let fullBody = false;
      if (PetTypeEnum.COW === typeId) {
        fullBody = true;
      }
      let petImage = this._component?.roomEngine?.getPetImage(
        typeId,
        petFigureData.paletteId,
        petFigureData.color,
        new Vector3d(direction * 45),
        size,
        this,
        fullBody,
        0,
        petFigureData.customParts,
        posture,
      );
      if (petImage != null) {
        image = petImage.data;
        if (petImage.id > 0) {
          this._petImageIdToFigureString.add(petImage.id, petFigureData.figureString);
        }
      }
      this._avatarColorCache.add(figure, petFigureData.color);
    }
    if (image != null) {
      this._petImageCache.add(cacheKey, image);
    }
    return image;
  }
  imageReady(imageId, bitmapData) {
    let figureString = this.disposed ? null : this._petImageIdToFigureString.remove(imageId);
    if (figureString != null) {
      this.petImageReady(figureString);
      this._petImageCache.add(figureString, bitmapData);
    } else {
      bitmapData.dispose();
    }
  }
  imageFailed(imageId) {
    if (!this.disposed) {
      this._petImageIdToFigureString.remove(imageId);
    }
  }
  petImageReady(figureString) {
    let bitmap = this._petImageCache.remove(figureString) ?? null;
    if (bitmap != null) {
      this._disposableBitmaps.push(bitmap);
    }
    if (this._disposableBitmaps.length > ChatBubbleFactory.MAX_DISPOSABLE_BITMAPS) {
      this.discardOldBitmaps();
    }
  }
  avatarImageReady(figure) {
    if (this.disposed) return;
    let bitmap = this._avatarImageCache.remove(figure) ?? null;
    this._avatarColorCache.remove(figure);
    if (bitmap != null) {
      this._disposableBitmaps.push(bitmap);
    }
    if (this._disposableBitmaps.length > ChatBubbleFactory.MAX_DISPOSABLE_BITMAPS) {
      this.discardOldBitmaps();
    }
  }
  discardOldBitmaps() {
    for (let bitmap of this._disposableBitmaps) bitmap.dispose();
    this._disposableBitmaps = [];
  }
  get chatStyleLibrary() {
    return this._chatStyleLibrary;
  }
  applySpecialChatContent(chatItem, userName) {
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
          this._component.localizations.getLocalizationWithParams(
            "widgets.chatbubble.respect",
            "",
            "username",
            userName,
          ) ?? "";
        return;
      }
      if (chatItem.chatType === RoomSessionChatEvent.CHAT_TYPE_PETRESPECT) {
        chatItem.text =
          this._component.localizations.getLocalizationWithParams(
            "widget.chatbubble.petrespect",
            "",
            "petname",
            userName,
          ) ?? "";
        return;
      }
      if (chatItem.chatType === RoomSessionChatEvent.CHAT_TYPE_PETTREAT) {
        chatItem.text =
          this._component.localizations.getLocalizationWithParams(
            "widget.chatbubble.pettreat",
            "",
            "petname",
            userName,
          ) ?? "";
        return;
      }
      if (chatItem.chatType === RoomSessionChatEvent.CHAT_TYPE_PING) {
        chatItem.text = chatItem.extraParam >= 0 ? `Ping: ${chatItem.extraParam} ms` : "Ping: measuring...";
        return;
      }
      if (chatItem.chatType === RoomSessionChatEvent.CHAT_TYPE_HAND_ITEM_RECEIVED) {
        let localizationKey = "widget.chatbubble.handitem";
        let localization =
          this._component.localizations.getLocalization(
            `handitem${chatItem.extraParam}`,
            `handitem${chatItem.extraParam}`,
          ) ?? "";
        this._component.localizations.registerParameter(localizationKey, "username", userName);
        this._component.localizations.registerParameter(localizationKey, "handitem", localization);
        chatItem.text = this._component.localizations.getLocalizationRaw(localizationKey)?.value ?? "";
        chatItem.style = SystemChatStyleEnum.GENERIC;
        return;
      }
      if (chatItem.chatType === RoomSessionChatEvent.CHAT_TYPE_MUTE_REMAINING) {
        let localizationKey = "widget.chatbubble.mutetime";
        let seconds = String(chatItem.extraParam % 60);
        let minutes = String(chatItem.extraParam > 0 ? Math.floor((chatItem.extraParam % 3600) / 60) : 0);
        let hours = String(chatItem.extraParam > 0 ? Math.floor(chatItem.extraParam / 3600) : 0);
        this._component.localizations.registerParameter(localizationKey, "hours", hours);
        this._component.localizations.registerParameter(localizationKey, "minutes", minutes);
        this._component.localizations.registerParameter(localizationKey, "seconds", seconds);
        chatItem.text = this._component.localizations.getLocalizationRaw(localizationKey)?.value ?? "";
        chatItem.style = SystemChatStyleEnum.GENERIC;
        return;
      }
      if (
        chatItem.chatType === RoomSessionChatEvent.CHAT_TYPE_PETREVIVE ||
        chatItem.chatType === RoomSessionChatEvent.CHAT_TYPE_PET_REBREED_FERTILIZE ||
        chatItem.chatType === RoomSessionChatEvent.CHAT_TYPE_PET_SPEED_FERTILIZE
      ) {
        let localizationKey = "widget.chatbubble.petrevived";
        if (chatItem.chatType === RoomSessionChatEvent.CHAT_TYPE_PET_REBREED_FERTILIZE) {
          localizationKey = "widget.chatbubble.petrefertilized";
        } else {
          if (chatItem.chatType === RoomSessionChatEvent.CHAT_TYPE_PET_SPEED_FERTILIZE) {
            localizationKey = "widget.chatbubble.petspeedfertilized";
          }
        }
        this._component.localizations.registerParameter(localizationKey, "petName", userName);
        this._component.localizations.registerParameter(
          localizationKey,
          "userName",
          this.resolveRoomUserName(chatItem.roomId, chatItem.extraParam),
        );
        chatItem.text = this._component.localizations.getLocalizationRaw(localizationKey)?.value ?? "";
        chatItem.style = SystemChatStyleEnum.GENERIC;
      }
    }
  }
  isSystemNotificationChat(chatType) {
    switch (chatType) {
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
  resolveRoomUserName(roomId, objectId) {
    let roomObject =
      this._component?.roomEngine?.getRoomObject(roomId, objectId, RoomObjectCategoryEnum.OBJECT_CATEGORY_USER) ?? null;
    return roomObject == null
      ? ""
      : ((
          this._component?.roomSessionManager
            ?.getSession(roomId)
            ?.userDataManager.getUserDataByIndex(roomObject.getId()) ?? null
        )?.name ?? "");
  }
};
