var HabboFreeFlowChat = class HabboFreeFlowChat extends Component {
  static {
    __name(this, "HabboFreeFlowChat");
  }
  static ZERO_POINT = new FlashPoint(0, 0);
  static CHAT_FONT_SIZE_MODE_MIN = 0;
  static CHAT_FONT_SIZE_MODE_MAX = 4;
  _chatEventHandler = null;
  _roomSessionEventHandler = null;
  _chatHistoryBuffer = null;
  _chatFlowStage = null;
  _chatHistoryScrollView = null;
  _r0c086518dec6c7 = true;
  _re93eb79cf7c244 = true;
  _chatHistoryPulldown = null;
  _chatFlowViewer = null;
  _chatViewController = null;
  _chatBubbleFactory = null;
  _perkAllowancesReceived = false;
  _isInRoom = false;
  _roomChatSettings = null;
  _preferedChatStyle = 1;
  _chatFontSizeMode = 0;
  _chatMode = RoomChatSettings.CHAT_MODE_FREE_FLOW;
  _chatBubbleWidth = RoomChatSettings.CHAT_BUBBLE_WIDTH_NORMAL;
  _chatScrollSpeed = RoomChatSettings.CHAT_SCROLL_SPEED_NORMAL;
  _roomFloodSensitivity = RoomChatSettings.FLOOD_FILTER_NORMAL;
  _roomChangeInserted = false;
  constructor(e, t = 0, r = null) {
    super(e, t, r);
    this.refreshEffectiveChatSettings();
  }
  get dependencies() {
    return super.dependencies.concat([
      new ComponentDependency(
        new IIDSessionDataManager(),
        (e) => {
          this._sessionDataManager = e;
        },
        false,
      ),
      new ComponentDependency(
        new IIDAvatarRenderManager(),
        (e) => {
          this._avatarRenderManager = e;
        },
        false,
      ),
      new ComponentDependency(new IIDHabboRoomSessionManager(), (e) => {
        this._roomSessionManager = e;
      }),
      new ComponentDependency(
        new IIDRoomEngine(),
        (e) => {
          this._roomEngine = e;
        },
        false,
      ),
      new ComponentDependency(new IIDHabboCommunicationManager(), (e) => {
        this._communication = e;
      }),
      new ComponentDependency(
        new IIDHabboNavigator(),
        (e) => {
          this._navigator = e;
        },
        false,
      ),
      new ComponentDependency(
        new IIDHabboModeration(),
        (e) => {
          this._moderation = e;
        },
        false,
      ),
      new ComponentDependency(
        new IIDHabboRoomUI(),
        (e) => {
          this._roomUI = e;
        },
        false,
      ),
      new ComponentDependency(
        new IIDHabboGameManager(),
        (e) => {
          this._gameManager = e;
        },
        false,
      ),
      new ComponentDependency(
        new IIDHabboLocalizationManager(),
        (e) => {
          this._localizationManager = e;
        },
        false,
      ),
      new ComponentDependency(
        new IIDHabboToolbar(),
        (e) => {
          this._toolbar = e;
        },
        false,
      ),
      new ComponentDependency(
        new IIDHabboWindowManager(),
        (e) => {
          this._windowManager = e;
        },
        false,
      ),
    ]);
  }
  initComponent() {
    this._communication?.addHabboConnectionMessageEvent(
      new PerkAllowancesMessageEvent((e) => this.onPerkAllowances(e)),
    );
    this._communication?.addHabboConnectionMessageEvent(new RoomEntryInfoMessageEvent((e) => this.onRoomEnter(e)));
    this._communication?.addHabboConnectionMessageEvent(new GetGuestRoomResultEvent((e) => this.onGuestRoomData(e)));
    this._communication?.addHabboConnectionMessageEvent(
      new RoomChatSettingsMessageEvent((e) => this.onRoomChatSettings(e)),
    );
    this._communication?.addHabboConnectionMessageEvent(
      new AccountPreferencesEvent((e) => this.onAccountPreferences(e)),
    );
  }
  dispose() {
    if (!this.disposed) {
      this.roomLeft();
      this._chatBubbleFactory?.dispose();
      this._chatBubbleFactory = null;
      this._chatEventHandler?.dispose();
      this._chatEventHandler = null;
      this._roomSessionEventHandler?.dispose();
      this._roomSessionEventHandler = null;
      this._chatHistoryBuffer?.dispose();
      this._chatHistoryBuffer = null;
      this._avatarRenderManager = null;
      this._roomSessionManager = null;
      this._roomEngine = null;
      this._navigator = null;
      this._moderation = null;
      this._roomUI = null;
      this._gameManager = null;
      this._localizationManager = null;
      this._toolbar = null;
      this._communication = null;
      this._windowManager = null;
      this._sessionDataManager = null;
      super.dispose();
    }
  }
  static getCurrentTimeStamp() {
    return formatCurrentTimeStamp();
  }
  getRoomChangeBitmap() {
    return this.assets.getAssetByName("room_change")?.content ?? null;
  }
  get roomSessionManager() {
    return this._roomSessionManager;
  }
  get roomEngine() {
    return this._roomEngine;
  }
  get avatarRenderManager_() {
    return this._avatarRenderManager;
  }
  get gameManager() {
    return this._gameManager;
  }
  get localizations() {
    return this._localizationManager;
  }
  get windowManager() {
    return this._windowManager;
  }
  get sessionDataManager() {
    return this._sessionDataManager;
  }
  roomEntered() {
    this._isInRoom = true;
    if (
      this._perkAllowancesReceived &&
      this._chatBubbleFactory != null &&
      this._chatEventHandler != null &&
      this._roomSessionEventHandler != null &&
      this._chatHistoryBuffer != null
    ) {
      this._chatFlowStage = new ChatFlowStage(this);
      this._chatFlowViewer = new ChatFlowViewer(this, this._chatFlowStage);
      this._chatHistoryScrollView = new ChatHistoryScrollView(this, this._chatHistoryBuffer);
      this._chatHistoryPulldown = new ChatHistoryTray(this, this._chatHistoryScrollView);
      this._chatViewController = new ChatViewController(this, this._chatFlowViewer, this._chatHistoryPulldown);
      this._ra51b2bee6cd62b = this._r0c086518dec6c7;
      this._r6576904ef9d719 = this._re93eb79cf7c244;
    }
  }
  set _ra51b2bee6cd62b(e) {
    this._r0c086518dec6c7 = e;
    let t = this._chatFlowViewer?.rootDisplayObject;
    if (t != null) {
      t.visible = e;
    }
  }
  set _r6576904ef9d719(e) {
    this._re93eb79cf7c244 = e;
    if (this._chatHistoryPulldown != null) {
      this._chatHistoryPulldown.enabled = e;
    }
  }
  roomLeft() {
    this._r0c086518dec6c7 = true;
    this._re93eb79cf7c244 = true;
    this._chatHistoryPulldown?.dispose();
    this._chatHistoryPulldown = null;
    this._chatHistoryScrollView?.dispose();
    this._chatHistoryScrollView = null;
    this._chatFlowViewer?.dispose();
    this._chatFlowViewer = null;
    this._chatFlowStage?.dispose();
    this._chatFlowStage = null;
    this._chatViewController?.dispose();
    this._chatViewController = null;
    this._chatBubbleFactory?.clearImageCaches();
    this._isInRoom = false;
  }
  fixHtml(e, t) {
    if (!t.allowHTML) {
      e.text = e.text.replace(/</g, "&lt;").replace(/>/g, "&gt;");
      e.text = e.text.replace(/&#[0-9]+;/g, "");
      e.text = e.text.replace(/&#x[0-9]+;/g, "");
    }
    let r = t.textFormat?.color != null ? Number(t.textFormat.color) : 0;
    e.tableTabMarkupEnabled = t.isNotification && _i49712cf80c534c.hasTableTabMarkup(e.text);
    if (t.isNotification) {
      e.text = _i49712cf80c534c.applyToElements(e.text, r, e.tableTabMarkupEnabled);
    }
    e.text = _i49712cf80c534c.applyColourToChat(e.text, r);
  }
  insertChat(e) {
    if (!this._perkAllowancesReceived || this._chatHistoryBuffer == null || this._chatFlowStage == null) return;
    let t = this.chatStyleLibrary?.getStyle(e.style);
    if (t == null) return;
    this.fixHtml(e, t);
    this._chatHistoryBuffer.insertChat(e);
    let r;
    try {
      r = this._chatBubbleFactory?.getNewChatBubble(e) ?? null;
    } catch (s) {
      if ((typeof s == "object" && s != null && "errorID" in s ? Number(s.errorID) : -1) === 2015) return;
      throw s;
    }
    let a = this._chatFlowStage.insertBubble(r);
    this._chatFlowViewer?.insertBubble(r, a);
  }
  getScreenPointFromRoomLocation(e, t) {
    let r = this._chatFlowViewer?.rootDisplayObject?.stage ?? null;
    if (this._roomEngine == null || this._chatFlowViewer == null || r == null) return HabboFreeFlowChat.ZERO_POINT;
    let a = (this.flags & 1) !== 0 ? 1 : -1;
    let s = this._roomEngine.getRoomCanvasGeometry(e, a);
    let o = this._roomEngine.getRoomCanvasScale(e, a);
    if (this._roomEngine.getRoomCanvasIsFlipped(e, a)) {
      o = -o;
    }
    let d = (r.stageWidth * o) / 2;
    let c = (r.stageHeight * o) / 2;
    if (s != null && t != null) {
      let f = s.getScreenPoint(t);
      if (f != null) {
        d += f.x * o;
        c += f.y * o;
        let l = this._roomEngine.getRoomCanvasScreenOffset(e, a);
        if (l != null) {
          d += l.x;
          c += l.y;
        }
      }
    }
    return new FlashPoint(d, c);
  }
  get chatFlowViewer() {
    return this._chatFlowViewer;
  }
  getRoomCanvasScreenOffset(e) {
    return this._roomEngine?.getRoomCanvasScreenOffset(e) ?? null;
  }
  get chatBubbleFactory() {
    return this._chatBubbleFactory;
  }
  get chatHistoryScrollView() {
    return this._chatHistoryScrollView;
  }
  get displayObject() {
    return this._chatViewController?.rootDisplayObject ?? null;
  }
  disableRoomMouseEventsLeftOfX(e) {
    if (this._roomEngine != null) {
      this._roomEngine.mouseEventsDisabledLeftToX = e;
    }
  }
  selectAvatarWithChatItem(e) {
    this.selectAvatar(e.roomId, e.userId);
  }
  selectAvatar(e, t) {
    if (this._roomUI == null || t < 0) return;
    this._roomUI.desktop?.processWidgetMessage(
      new RoomWidgetRoomObjectMessage(
        RoomWidgetRoomObjectMessage.GET_OBJECT_INFO,
        t,
        RoomObjectCategoryEnum.OBJECT_CATEGORY_USER,
      ),
    );
    this._roomEngine?.selectAvatar(e, t);
    let a = this._roomSessionManager?.getSession(e) ?? null;
    let s = a?.userDataManager.getUserDataByIndex(t) ?? null;
    if (a != null && s != null) {
      let o = a.userDataManager.getUserDataByIndex(t);
      if (o != null && this._moderation != null) {
        this._moderation.userSelected(s.webID, o.name);
      }
    }
  }
  get roomChatSettings() {
    return this._roomChatSettings;
  }
  get roomChatBorderLimited() {
    return this._roomChatSettings != null
      ? this._roomChatSettings.mode === RoomChatSettings.CHAT_MODE_LINE_BY_LINE
      : false;
  }
  clickHasToPropagate(e) {
    return this._roomUI?.mouseEventPositionHasContextMenu(e) ?? false;
  }
  get chatStyleLibrary() {
    return this._chatBubbleFactory?.chatStyleLibrary ?? null;
  }
  get lineByLineChatMode() {
    return this._chatMode === RoomChatSettings.CHAT_MODE_LINE_BY_LINE;
  }
  set lineByLineChatMode(e) {
    this.chatMode = e ? RoomChatSettings.CHAT_MODE_LINE_BY_LINE : RoomChatSettings.CHAT_MODE_FREE_FLOW;
  }
  get preferedChatStyle() {
    return this._preferedChatStyle;
  }
  set preferedChatStyle(e) {
    this._preferedChatStyle = e;
    this._communication?.connection.send(
      new SetChatStylePreferenceComposer(this._preferedChatStyle, this._chatFontSizeMode),
    );
  }
  get chatFontSizeMode() {
    return this._chatFontSizeMode;
  }
  set chatFontSizeMode(e) {
    this._chatFontSizeMode = this.clampChatFontSizeMode(e);
    this._communication?.connection.send(
      new SetChatStylePreferenceComposer(this._preferedChatStyle, this._chatFontSizeMode),
    );
  }
  get chatMode() {
    return this._chatMode;
  }
  set chatMode(e) {
    this.updateChatPreferences(e, this._chatBubbleWidth, this._chatScrollSpeed);
  }
  get chatBubbleWidth() {
    return this._chatBubbleWidth;
  }
  set chatBubbleWidth(e) {
    this.updateChatPreferences(this._chatMode, e, this._chatScrollSpeed);
  }
  get chatScrollSpeed() {
    return this._chatScrollSpeed;
  }
  set chatScrollSpeed(e) {
    this.updateChatPreferences(this._chatMode, this._chatBubbleWidth, e);
  }
  updateChatPreferences(e, t, r) {
    e = this.sanitizeChatMode(e);
    t = this.sanitizeChatBubbleWidth(t);
    r = this.sanitizeChatScrollSpeed(r);
    !(this._chatMode === e && this._chatBubbleWidth === t && this._chatScrollSpeed === r) &&
      ((this._chatMode = e),
      (this._chatBubbleWidth = t),
      (this._chatScrollSpeed = r),
      this.refreshEffectiveChatSettings(),
      this.refreshChatSettings(),
      this.sendChatPreferences());
  }
  get chatFontSizeScale() {
    switch (this._chatFontSizeMode) {
      case 1:
        return 1.15;
      case 2:
        return 1.3;
      case 3:
        return 1.5;
      case 4:
        return 1.75;
      default:
        return 1;
    }
  }
  clampChatFontSizeMode(e) {
    return e < HabboFreeFlowChat.CHAT_FONT_SIZE_MODE_MIN
      ? HabboFreeFlowChat.CHAT_FONT_SIZE_MODE_MIN
      : e > HabboFreeFlowChat.CHAT_FONT_SIZE_MODE_MAX
        ? HabboFreeFlowChat.CHAT_FONT_SIZE_MODE_MAX
        : e;
  }
  refreshEffectiveChatSettings() {
    this._roomChatSettings = new RoomChatSettings(
      this._chatMode,
      this._chatBubbleWidth,
      this._chatScrollSpeed,
      this._roomFloodSensitivity,
    );
  }
  refreshChatSettings() {
    if (this._isInRoom && this._chatFlowStage != null) {
      this._chatFlowStage.refreshSettings();
    }
  }
  sendChatPreferences() {
    this._communication?.connection.send(
      new SetChatPreferencesMessageComposer(this._chatMode, this._chatBubbleWidth, this._chatScrollSpeed),
    );
  }
  sanitizeChatMode(e) {
    switch (e) {
      case RoomChatSettings.CHAT_MODE_FREE_FLOW:
      case RoomChatSettings.CHAT_MODE_LINE_BY_LINE:
        return e;
      default:
        return RoomChatSettings.CHAT_MODE_FREE_FLOW;
    }
  }
  sanitizeChatBubbleWidth(e) {
    switch (e) {
      case RoomChatSettings.CHAT_BUBBLE_WIDTH_WIDE:
      case RoomChatSettings.CHAT_BUBBLE_WIDTH_NORMAL:
      case RoomChatSettings.CHAT_BUBBLE_WIDTH_THIN:
        return e;
      default:
        return RoomChatSettings.CHAT_BUBBLE_WIDTH_NORMAL;
    }
  }
  sanitizeChatScrollSpeed(e) {
    switch (e) {
      case RoomChatSettings.CHAT_SCROLL_SPEED_FAST:
      case RoomChatSettings.CHAT_SCROLL_SPEED_NORMAL:
      case RoomChatSettings.CHAT_SCROLL_SPEED_SLOW:
        return e;
      default:
        return RoomChatSettings.CHAT_SCROLL_SPEED_NORMAL;
    }
  }
  clear() {
    this._chatFlowStage?.clear();
  }
  static createNineSliceSprite(e, t) {
    return create9SliceSprite(e, t);
  }
  static createManualNineSliceSprite(e, t) {
    return new ManualNineSliceSprite(e, t);
  }
  toggleVisibility() {
    if (!(!this._perkAllowancesReceived || this._chatHistoryPulldown == null)) {
      this._chatHistoryPulldown.toggleHistoryVisibility();
    }
  }
  set visible(e) {
    if (this._chatHistoryPulldown != null) {
      this._chatHistoryPulldown.visible = e;
    }
  }
  isNotificationStyle(e) {
    let t = this.chatStyleLibrary?.getStyle(e);
    return t != null && t.isNotification;
  }
  get toolbar() {
    return this._toolbar;
  }
  createPreviewBitmap(e, t) {
    let r = this.chatStyleLibrary?.getStyle(t);
    if (r == null) return null;
    let a = new RoomSessionChatEvent(
      RoomSessionChatEvent.ROOM_SESSION_CHAT_EVENT,
      null,
      -1,
      "",
      RoomSessionChatEvent.CHAT_TYPE_SPEAK,
    );
    let s = new ChatItem(a, getTimer(), null, 0, null, null, null, e);
    return this.renderPreviewBubble(s, r, e, null, (o, d) => o.drawToBitmap(d));
  }
  createNamePreviewBitmap(e, t, r, a) {
    let s = a == null ? null : this._roomSessionManager?.getSession(a);
    let o = this._chatBubbleFactory?.chatStyleLibrary?.getStyle(t);
    if ((a != null && s == null) || !(o instanceof ChatStyle) || !this._chatBubbleFactory) return null;
    let d = new RoomSessionChatEvent(
      RoomSessionChatEvent.ROOM_SESSION_CHAT_EVENT,
      s ?? null,
      s?.ownUserRoomId ?? 0,
      "\u2026",
      RoomSessionChatEvent.CHAT_TYPE_SPEAK,
      t,
    );
    let c =
      s == null
        ? new ChatItem(d, getTimer(), null, 0, null, null, this._sessionDataManager?.figure || null, e)
        : new ChatItem(d, getTimer());
    let f = e.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
    let l = this._chatBubbleFactory.getNewChatBubble(c, true, { senderName: f, width: r });
    let b = null;
    try {
      l.repositionPointer(l.width >> 1);
      b = new BitmapData(l.width, l.height, true, 0);
      l.visible = true;
      b.draw(l);
      return b;
    } catch (_) {
      throw (b?.dispose(), _);
    } finally {
      l.dispose();
    }
  }
  createChatMessagePreviewBitmap(e, t, r, a, s) {
    let o = this.chatStyleLibrary?.getStyle(r);
    if (o == null) return null;
    let d = new RoomSessionChatEvent(
      RoomSessionChatEvent.ROOM_SESSION_CHAT_EVENT,
      null,
      -1,
      e,
      a,
      r,
      null,
      -1,
      s,
      t == null,
    );
    let c = new ChatItem(d, getTimer(), null, 0, null, null, null, t);
    this.fixHtml(c, o);
    return this.renderPreviewBubble(c, o, t, o.iconImage, (f, l) => {
      f.visible = true;
      l.draw(f);
    });
  }
  renderPreviewBubble(e, t, r, a, s) {
    let o = new FreeFlowPooledChatBubble(this);
    o.chatItem = e;
    o.face = a;
    o.style = t;
    let d = null;
    try {
      o.recreate(r, 0, false);
      d = new BitmapData(o.width, o.height, true, 0);
      s(o, d);
      return d;
    } catch (c) {
      throw (d?.dispose(), c);
    } finally {
      o.dispose();
    }
  }
  recycleChatBubble(e) {
    e.unregister();
    this._chatBubbleFactory?.recycle(e);
  }
  createLinkEvent(e) {
    this.context.createLinkEvent(e);
  }
  onPerkAllowances = __name((e) => {
    let t = this._perkAllowancesReceived;
    this._perkAllowancesReceived = true;
    if (!t && this._perkAllowancesReceived) {
      this._chatBubbleFactory = new ChatBubbleFactory(this);
      this._chatEventHandler = new ChatEventHandler(this);
      this._roomSessionEventHandler = new RoomSessionEventHandler(this);
      this._chatHistoryBuffer = new ChatHistoryBuffer(this);
      if (this._isInRoom) {
        this.roomEntered();
      }
    } else {
      if (t && !this._perkAllowancesReceived) {
        this._chatBubbleFactory?.dispose();
        this._chatBubbleFactory = null;
        this._chatEventHandler?.dispose();
        this._chatEventHandler = null;
        this._roomSessionEventHandler?.dispose();
        this._roomSessionEventHandler = null;
        this._chatHistoryBuffer?.dispose();
        this._chatHistoryBuffer = null;
        this.roomLeft();
      }
    }
  }, "onPerkAllowances");
  onGuestRoomData = __name((e) => {
    let t = e.getParser();
    if (this._chatHistoryBuffer != null && !this._roomChangeInserted) {
      this._chatHistoryBuffer.insertRoomChange(t.data);
    }
    this._roomChangeInserted = true;
    if (t.chatSettings != null) {
      this._roomFloodSensitivity = t.chatSettings.floodSensitivity;
      this.refreshEffectiveChatSettings();
    }
    this._chatFlowStage?.refreshSettings();
  }, "onGuestRoomData");
  onRoomEnter = __name((e) => {
    this._roomChangeInserted = false;
    this.clear();
  }, "onRoomEnter");
  onRoomChatSettings = __name((e) => {
    let t = e.getParser().chatSettings;
    this._roomFloodSensitivity = t != null ? t.floodSensitivity : RoomChatSettings.FLOOD_FILTER_NORMAL;
    this.refreshEffectiveChatSettings();
    if (this._isInRoom && this._chatFlowStage != null) {
      this._chatFlowStage.refreshSettings();
    }
  }, "onRoomChatSettings");
  onAccountPreferences = __name((e) => {
    let t = e.getParser();
    this._preferedChatStyle = t.preferedChatStyle;
    this._chatFontSizeMode = this.clampChatFontSizeMode(t.wiredUiStyle);
    this._chatMode = this.sanitizeChatMode(t.chatMode);
    this._chatBubbleWidth = this.sanitizeChatBubbleWidth(t.chatBubbleWidth);
    this._chatScrollSpeed = this.sanitizeChatScrollSpeed(t.chatScrollSpeed);
    this.refreshEffectiveChatSettings();
    if (this._isInRoom && this._chatFlowStage != null) {
      this._chatFlowStage.refreshSettings();
    }
  }, "onAccountPreferences");
};
