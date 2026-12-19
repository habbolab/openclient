var ChatBubbleFactory = class ChatBubbleFactory {
  constructor(e) {
    this._component = e;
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
    let a = this._component;
    let s = e.forcedFigure != null || e.forcedUserName != null;
    let d =
      (s ? null : a?.roomSessionManager?.getSession(e.roomId))?.userDataManager.getUserDataByIndex(e.userId) ?? null;
    let c = "";
    if (s) {
      c = e.forcedUserName ?? "";
    } else {
      if (d != null) {
        c = d.name;
      }
    }
    this.applySpecialChatContent(e, c);
    let f = this._chatStyleLibrary?.getStyle(e.style);
    let l = 0;
    let b = f?.iconImage ?? null;
    if (s) {
      if (b == null) {
        b = this.getUserImage(e.forcedFigure);
      }
      if (r != null && e.forcedFigure != null) {
        l = this._avatarColorCache.getValue(e.forcedFigure) ?? 0;
      }
    } else if (d != null) {
      let m = d.figure;
      if (b == null)
        switch (d.type) {
          case RoomObjectTypeEnum.OBJECT_TYPE_PET: {
            let w =
              (
                a?.roomEngine?.getRoomObject(e.roomId, d.roomObjectId, RoomObjectCategoryEnum.OBJECT_CATEGORY_USER) ??
                null
              )
                ?.getModel()
                ?.getString(RoomObjectVariableEnum.AVATAR_POSTURE) ?? null;
            b = this.getPetImage(m, 2, true, 32, w);
            break;
          }
          case RoomObjectTypeEnum.OBJECT_TYPE_USER:
            b = this.getUserImage(m);
            break;
          default:
            break;
        }
      l = this._avatarColorCache.getValue(m) ?? 0;
    }
    let u = (t ? null : this._bubblePool.pop()) ?? new FreeFlowPooledChatBubble(a);
    let p = f?.textFormat?.color;
    u.chatItem = e;
    u.style = f ?? new BlankStyle();
    u.face = b;
    u.recreate(
      r?.senderName ?? c,
      e.forcedColorValue != null ? Number(e.forcedColorValue) : l,
      r == null && (a?.roomChatBorderLimited ?? false),
      -1,
      r?.width,
    );
    if (f != null && f.textFormat != null && p != null) {
      f.textFormat.color = p;
    }
    return u;
  }
  getNewEmptySpace(e) {
    let t = new BlankStyle();
    let r = new RoomSessionChatEvent(
      RoomSessionChatEvent.ROOM_SESSION_CHAT_EVENT,
      null,
      -1,
      "",
      RoomSessionChatEvent.CHAT_TYPE_WHISPER,
    );
    let a = new ChatItem(r, getTimer());
    let s = this._bubblePool.pop() ?? new FreeFlowPooledChatBubble(this._component);
    s.chatItem = a;
    s.style = t;
    s.face = null;
    s.recreate("", 0, false, ChatFlowStage.MOVE_UP_AMOUNT_PIXELS);
    return s;
  }
  getHistoryLineEntry(e) {
    let t = this._component;
    let a = (t?.roomSessionManager?.getSession(e.roomId) ?? null)?.userDataManager.getUserDataByIndex(e.userId) ?? null;
    let s = "";
    let o = -1;
    let d = false;
    if (e.forcedFigure != null || e.forcedUserName != null) {
      s = e.forcedUserName ?? "";
    } else {
      if (a != null) {
        s = a.name;
      }
    }
    this.applySpecialChatContent(e, s);
    let c = this._chatStyleLibrary?.getStyle(e.style);
    if (
      a != null &&
      !(c?.isNotification ?? false) &&
      a.type === RoomObjectTypeEnum.OBJECT_TYPE_USER &&
      a.webID > 0 &&
      a.webID !== (t?.sessionDataManager?.userId ?? 0)
    ) {
      o = a.webID;
      d = true;
    }
    if (this.isSystemNotificationChat(e.chatType)) {
      d = false;
    }
    let f = 0;
    let l = c?.iconImage ?? null;
    if (e.forcedFigure != null || e.forcedUserName != null) {
      if (l == null) {
        l = this.getUserImage(e.forcedFigure);
      }
    } else if (a != null) {
      let u = a.figure;
      if (l == null)
        switch (a.type) {
          case RoomObjectTypeEnum.OBJECT_TYPE_PET: {
            let m =
              (
                t?.roomEngine?.getRoomObject(e.roomId, a.roomObjectId, RoomObjectCategoryEnum.OBJECT_CATEGORY_USER) ??
                null
              )
                ?.getModel()
                ?.getString(RoomObjectVariableEnum.AVATAR_POSTURE) ?? null;
            l = this.getPetImage(u, 2, false, 32, m);
            break;
          }
          case RoomObjectTypeEnum.OBJECT_TYPE_BOT:
          case RoomObjectTypeEnum.OBJECT_TYPE_RENTABLE_BOT:
          case RoomObjectTypeEnum.OBJECT_TYPE_USER:
            l = this.getUserImage(u);
            break;
          default:
            break;
        }
      f = this._avatarColorCache.getValue(u) ?? 0;
    }
    let b = new ChatBubble(
      e,
      c ?? new BlankStyle(),
      l,
      s,
      e.forcedColorValue != null ? Number(e.forcedColorValue) : f,
      t,
      RoomChatSettings.CHAT_BUBBLE_WIDTH_NORMAL,
    );
    let _ = new BitmapData(b.width, b.height, true, 0);
    try {
      b.drawToBitmap(_);
      return new ChatHistoryEntryBitmapBubble(e, d, o, s, _, b.overlap);
    } finally {
      b.dispose();
      b.getPixiContainer().destroy();
      _.dispose();
    }
  }
  getHistoryRoomChangeEntry(e) {
    return new ChatHistoryRoomChangeEntry(e, this._component);
  }
  recycle(e) {
    this._bubblePool.push(e);
  }
  getUserImage(e) {
    if (e == null) return null;
    let t = this._component?.getBoolean("zoom.enabled") ?? false;
    let r = this._avatarImageCache.getValue(e) ?? null;
    if (r == null) {
      let a = this._component?.avatarRenderManager_?.createAvatarImage(
        e,
        t ? AvatarScaleType.LARGE : AvatarScaleType.SMALL,
        null,
        this,
      );
      if (a != null) {
        r = HabboFaceFocuser.focusUserFace(a, AvatarSetType.HEAD, 2, t ? 0.5 : 1);
        let s = a.getPartColor(AvatarFigurePartType.CHEST);
        a.dispose();
        if (s != null) {
          this._avatarColorCache.add(e, s.rgb);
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
      let c = new PetFigureData(e);
      let f = c.typeId;
      let l = false;
      if (PetTypeEnum.COW === f) {
        l = true;
      }
      let b = this._component?.roomEngine?.getPetImage(
        f,
        c.paletteId,
        c.color,
        new Vector3d(t * 45),
        a,
        this,
        l,
        0,
        c.customParts,
        s,
      );
      if (b != null) {
        d = b.data;
        if (b.id > 0) {
          this._petImageIdToFigureString.add(b.id, c.figureString);
        }
      }
      this._avatarColorCache.add(e, c.color);
    }
    if (d != null) {
      this._petImageCache.add(o, d);
    }
    return d;
  }
  imageReady(e, t) {
    let r = this.disposed ? null : this._petImageIdToFigureString.remove(e);
    if (r != null) {
      this.petImageReady(r);
      this._petImageCache.add(r, t);
    } else {
      t.dispose();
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
  applySpecialChatContent(e, t) {
    if (e.chatType === RoomSessionChatEvent.CHAT_TYPE_SPECIAL_SYSTEM)
      switch (e.extraParam) {
        case ChatBubbleFactory.SPECIAL_SYSTEM_TYPE_EXPRESSION_67:
          e.text = "<b>6666666...  77777777777777...</b>";
          e.style = SystemChatStyleEnum.GENERIC;
          return;
      }
    if (this._component?.localizations != null) {
      if (e.chatType === RoomSessionChatEvent.CHAT_TYPE_RESPECT) {
        e.text =
          this._component.localizations.getLocalizationWithParams("widgets.chatbubble.respect", "", "username", t) ??
          "";
        return;
      }
      if (e.chatType === RoomSessionChatEvent.CHAT_TYPE_PETRESPECT) {
        e.text =
          this._component.localizations.getLocalizationWithParams("widget.chatbubble.petrespect", "", "petname", t) ??
          "";
        return;
      }
      if (e.chatType === RoomSessionChatEvent.CHAT_TYPE_PETTREAT) {
        e.text =
          this._component.localizations.getLocalizationWithParams("widget.chatbubble.pettreat", "", "petname", t) ?? "";
        return;
      }
      if (e.chatType === RoomSessionChatEvent.CHAT_TYPE_PING) {
        e.text = e.extraParam >= 0 ? `Ping: ${e.extraParam} ms` : "Ping: measuring...";
        return;
      }
      if (e.chatType === RoomSessionChatEvent.CHAT_TYPE_HAND_ITEM_RECEIVED) {
        let r = "widget.chatbubble.handitem";
        let a =
          this._component.localizations.getLocalization(`handitem${e.extraParam}`, `handitem${e.extraParam}`) ?? "";
        this._component.localizations.registerParameter(r, "username", t);
        this._component.localizations.registerParameter(r, "handitem", a);
        e.text = this._component.localizations.getLocalizationRaw(r)?.value ?? "";
        e.style = SystemChatStyleEnum.GENERIC;
        return;
      }
      if (e.chatType === RoomSessionChatEvent.CHAT_TYPE_MUTE_REMAINING) {
        let r = "widget.chatbubble.mutetime";
        let a = String(e.extraParam % 60);
        let s = String(e.extraParam > 0 ? Math.floor((e.extraParam % 3600) / 60) : 0);
        let o = String(e.extraParam > 0 ? Math.floor(e.extraParam / 3600) : 0);
        this._component.localizations.registerParameter(r, "hours", o);
        this._component.localizations.registerParameter(r, "minutes", s);
        this._component.localizations.registerParameter(r, "seconds", a);
        e.text = this._component.localizations.getLocalizationRaw(r)?.value ?? "";
        e.style = SystemChatStyleEnum.GENERIC;
        return;
      }
      if (
        e.chatType === RoomSessionChatEvent.CHAT_TYPE_PETREVIVE ||
        e.chatType === RoomSessionChatEvent.CHAT_TYPE_PET_REBREED_FERTILIZE ||
        e.chatType === RoomSessionChatEvent.CHAT_TYPE_PET_SPEED_FERTILIZE
      ) {
        let r = "widget.chatbubble.petrevived";
        if (e.chatType === RoomSessionChatEvent.CHAT_TYPE_PET_REBREED_FERTILIZE) {
          r = "widget.chatbubble.petrefertilized";
        } else {
          if (e.chatType === RoomSessionChatEvent.CHAT_TYPE_PET_SPEED_FERTILIZE) {
            r = "widget.chatbubble.petspeedfertilized";
          }
        }
        this._component.localizations.registerParameter(r, "petName", t);
        this._component.localizations.registerParameter(
          r,
          "userName",
          this.resolveRoomUserName(e.roomId, e.extraParam),
        );
        e.text = this._component.localizations.getLocalizationRaw(r)?.value ?? "";
        e.style = SystemChatStyleEnum.GENERIC;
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
    let r = this._component?.roomEngine?.getRoomObject(e, t, RoomObjectCategoryEnum.OBJECT_CATEGORY_USER) ?? null;
    return r == null
      ? ""
      : ((this._component?.roomSessionManager?.getSession(e)?.userDataManager.getUserDataByIndex(r.getId()) ?? null)
          ?.name ?? "");
  }
};
