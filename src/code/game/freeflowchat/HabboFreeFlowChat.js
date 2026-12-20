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
  constructor(e, t = 0, assetLibraryCollection = null) {
    super(e, t, assetLibraryCollection);
    this.refreshEffectiveChatSettings();
  }
  get dependencies() {
    return super.dependencies.concat([
      new ComponentDependency(
        new IIDSessionDataManager(),
        (sessionDataManager) => {
          this._sessionDataManager = sessionDataManager;
        },
        false,
      ),
      new ComponentDependency(
        new IIDAvatarRenderManager(),
        (avatarRenderManager) => {
          this._avatarRenderManager = avatarRenderManager;
        },
        false,
      ),
      new ComponentDependency(new IIDHabboRoomSessionManager(), (roomSessionManager) => {
        this._roomSessionManager = roomSessionManager;
      }),
      new ComponentDependency(
        new IIDRoomEngine(),
        (roomEngine) => {
          this._roomEngine = roomEngine;
        },
        false,
      ),
      new ComponentDependency(new IIDHabboCommunicationManager(), (communication) => {
        this._communication = communication;
      }),
      new ComponentDependency(
        new IIDHabboNavigator(),
        (navigator) => {
          this._navigator = navigator;
        },
        false,
      ),
      new ComponentDependency(
        new IIDHabboModeration(),
        (moderation) => {
          this._moderation = moderation;
        },
        false,
      ),
      new ComponentDependency(
        new IIDHabboRoomUI(),
        (roomUI) => {
          this._roomUI = roomUI;
        },
        false,
      ),
      new ComponentDependency(
        new IIDHabboGameManager(),
        (gameManager) => {
          this._gameManager = gameManager;
        },
        false,
      ),
      new ComponentDependency(
        new IIDHabboLocalizationManager(),
        (localizationManager) => {
          this._localizationManager = localizationManager;
        },
        false,
      ),
      new ComponentDependency(
        new IIDHabboToolbar(),
        (toolbar) => {
          this._toolbar = toolbar;
        },
        false,
      ),
      new ComponentDependency(
        new IIDHabboWindowManager(),
        (windowManager) => {
          this._windowManager = windowManager;
        },
        false,
      ),
    ]);
  }
  initComponent() {
    this._communication?.addHabboConnectionMessageEvent(
      new PerkAllowancesMessageEvent((event) => this.onPerkAllowances(event)),
    );
    this._communication?.addHabboConnectionMessageEvent(
      new RoomEntryInfoMessageEvent((event) => this.onRoomEnter(event)),
    );
    this._communication?.addHabboConnectionMessageEvent(
      new GetGuestRoomResultEvent((event) => this.onGuestRoomData(event)),
    );
    this._communication?.addHabboConnectionMessageEvent(
      new RoomChatSettingsMessageEvent((event) => this.onRoomChatSettings(event)),
    );
    this._communication?.addHabboConnectionMessageEvent(
      new AccountPreferencesEvent((event) => this.onAccountPreferences(event)),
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
  set _ra51b2bee6cd62b(r0c086518dec6c7) {
    this._r0c086518dec6c7 = r0c086518dec6c7;
    let rootDisplayObject = this._chatFlowViewer?.rootDisplayObject;
    if (rootDisplayObject != null) {
      rootDisplayObject.visible = r0c086518dec6c7;
    }
  }
  set _r6576904ef9d719(re93eb79cf7c244) {
    this._re93eb79cf7c244 = re93eb79cf7c244;
    if (this._chatHistoryPulldown != null) {
      this._chatHistoryPulldown.enabled = re93eb79cf7c244;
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
  fixHtml(chatItem, chatStyle) {
    if (!chatStyle.allowHTML) {
      chatItem.text = chatItem.text.replace(/</g, "&lt;").replace(/>/g, "&gt;");
      chatItem.text = chatItem.text.replace(/&#[0-9]+;/g, "");
      chatItem.text = chatItem.text.replace(/&#x[0-9]+;/g, "");
    }
    let r = chatStyle.textFormat?.color != null ? Number(chatStyle.textFormat.color) : 0;
    chatItem.tableTabMarkupEnabled = chatStyle.isNotification && ChatMarkup.hasTableTabMarkup(chatItem.text);
    if (chatStyle.isNotification) {
      chatItem.text = ChatMarkup.applyToElements(chatItem.text, r, chatItem.tableTabMarkupEnabled);
    }
    chatItem.text = ChatMarkup.applyColourToChat(chatItem.text, r);
  }
  insertChat(chatItem) {
    if (!this._perkAllowancesReceived || this._chatHistoryBuffer == null || this._chatFlowStage == null) return;
    let style = this.chatStyleLibrary?.getStyle(chatItem.style);
    if (style == null) return;
    this.fixHtml(chatItem, style);
    this._chatHistoryBuffer.insertChat(chatItem);
    let r;
    try {
      r = this._chatBubbleFactory?.getNewChatBubble(chatItem) ?? null;
    } catch (error) {
      if ((typeof error == "object" && error != null && "errorID" in error ? Number(error.errorID) : -1) === 2015)
        return;
      throw error;
    }
    let a = this._chatFlowStage.insertBubble(r);
    this._chatFlowViewer?.insertBubble(r, a);
  }
  getScreenPointFromRoomLocation(e, vector3d) {
    let stage = this._chatFlowViewer?.rootDisplayObject?.stage ?? null;
    if (this._roomEngine == null || this._chatFlowViewer == null || stage == null) return HabboFreeFlowChat.ZERO_POINT;
    let a = (this.flags & 1) !== 0 ? 1 : -1;
    let roomCanvasGeometry = this._roomEngine.getRoomCanvasGeometry(e, a);
    let o = this._roomEngine.getRoomCanvasScale(e, a);
    if (this._roomEngine.getRoomCanvasIsFlipped(e, a)) {
      o = -o;
    }
    let d = (stage.stageWidth * o) / 2;
    let c = (stage.stageHeight * o) / 2;
    if (roomCanvasGeometry != null && vector3d != null) {
      let screenPoint = roomCanvasGeometry.getScreenPoint(vector3d);
      if (screenPoint != null) {
        d += screenPoint.x * o;
        c += screenPoint.y * o;
        let roomCanvasScreenOffset = this._roomEngine.getRoomCanvasScreenOffset(e, a);
        if (roomCanvasScreenOffset != null) {
          d += roomCanvasScreenOffset.x;
          c += roomCanvasScreenOffset.y;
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
  selectAvatarWithChatItem(chatItem) {
    this.selectAvatar(chatItem.roomId, chatItem.userId);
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
    let session = this._roomSessionManager?.getSession(e) ?? null;
    let userDataByIndex = session?.userDataManager.getUserDataByIndex(t) ?? null;
    if (session != null && userDataByIndex != null) {
      let userDataByIndex2 = session.userDataManager.getUserDataByIndex(t);
      if (userDataByIndex2 != null && this._moderation != null) {
        this._moderation.userSelected(userDataByIndex.webID, userDataByIndex2.name);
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
  clickHasToPropagate(mouseEvent) {
    return this._roomUI?.mouseEventPositionHasContextMenu(mouseEvent) ?? false;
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
  set preferedChatStyle(preferedChatStyle) {
    this._preferedChatStyle = preferedChatStyle;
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
  updateChatPreferences(chatMode, chatBubbleWidth, chatScrollSpeed) {
    chatMode = this.sanitizeChatMode(chatMode);
    chatBubbleWidth = this.sanitizeChatBubbleWidth(chatBubbleWidth);
    chatScrollSpeed = this.sanitizeChatScrollSpeed(chatScrollSpeed);
    !(
      this._chatMode === chatMode &&
      this._chatBubbleWidth === chatBubbleWidth &&
      this._chatScrollSpeed === chatScrollSpeed
    ) &&
      ((this._chatMode = chatMode),
      (this._chatBubbleWidth = chatBubbleWidth),
      (this._chatScrollSpeed = chatScrollSpeed),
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
    let style = this.chatStyleLibrary?.getStyle(e);
    return style != null && style.isNotification;
  }
  get toolbar() {
    return this._toolbar;
  }
  createPreviewBitmap(e, t) {
    let style = this.chatStyleLibrary?.getStyle(t);
    if (style == null) return null;
    let roomSessionChatEvent = new RoomSessionChatEvent(
      RoomSessionChatEvent.ROOM_SESSION_CHAT_EVENT,
      null,
      -1,
      "",
      RoomSessionChatEvent.CHAT_TYPE_SPEAK,
    );
    let chatItem = new ChatItem(roomSessionChatEvent, getTimer(), null, 0, null, null, null, e);
    return this.renderPreviewBubble(chatItem, style, e, null, (o, d) => o.drawToBitmap(d));
  }
  createNamePreviewBitmap(e, t, width, a) {
    let s = a == null ? null : this._roomSessionManager?.getSession(a);
    let style = this._chatBubbleFactory?.chatStyleLibrary?.getStyle(t);
    if ((a != null && s == null) || !(style instanceof ChatStyle) || !this._chatBubbleFactory) return null;
    let roomSessionChatEvent = new RoomSessionChatEvent(
      RoomSessionChatEvent.ROOM_SESSION_CHAT_EVENT,
      s ?? null,
      s?.ownUserRoomId ?? 0,
      "\u2026",
      RoomSessionChatEvent.CHAT_TYPE_SPEAK,
      t,
    );
    let c =
      s == null
        ? new ChatItem(
            roomSessionChatEvent,
            getTimer(),
            null,
            0,
            null,
            null,
            this._sessionDataManager?.figure || null,
            e,
          )
        : new ChatItem(roomSessionChatEvent, getTimer());
    let f = e.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
    let newChatBubble = this._chatBubbleFactory.getNewChatBubble(c, true, { senderName: f, width });
    let b = null;
    try {
      newChatBubble.repositionPointer(newChatBubble.width >> 1);
      b = new BitmapData(newChatBubble.width, newChatBubble.height, true, 0);
      newChatBubble.visible = true;
      b.draw(newChatBubble);
      return b;
    } catch (error) {
      throw (b?.dispose(), error);
    } finally {
      newChatBubble.dispose();
    }
  }
  createChatMessagePreviewBitmap(e, t, r, a, s) {
    let style = this.chatStyleLibrary?.getStyle(r);
    if (style == null) return null;
    let roomSessionChatEvent = new RoomSessionChatEvent(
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
    let chatItem = new ChatItem(roomSessionChatEvent, getTimer(), null, 0, null, null, null, t);
    this.fixHtml(chatItem, style);
    return this.renderPreviewBubble(chatItem, style, t, style.iconImage, (f, l) => {
      f.visible = true;
      l.draw(f);
    });
  }
  renderPreviewBubble(e, t, r, a, s) {
    let freeFlowPooledChatBubble = new FreeFlowPooledChatBubble(this);
    freeFlowPooledChatBubble.chatItem = e;
    freeFlowPooledChatBubble.face = a;
    freeFlowPooledChatBubble.style = t;
    let d = null;
    try {
      freeFlowPooledChatBubble.recreate(r, 0, false);
      d = new BitmapData(freeFlowPooledChatBubble.width, freeFlowPooledChatBubble.height, true, 0);
      s(freeFlowPooledChatBubble, d);
      return d;
    } catch (error) {
      throw (d?.dispose(), error);
    } finally {
      freeFlowPooledChatBubble.dispose();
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
    let perkAllowancesReceived = this._perkAllowancesReceived;
    this._perkAllowancesReceived = true;
    if (!perkAllowancesReceived && this._perkAllowancesReceived) {
      this._chatBubbleFactory = new ChatBubbleFactory(this);
      this._chatEventHandler = new ChatEventHandler(this);
      this._roomSessionEventHandler = new RoomSessionEventHandler(this);
      this._chatHistoryBuffer = new ChatHistoryBuffer(this);
      if (this._isInRoom) {
        this.roomEntered();
      }
    } else {
      if (perkAllowancesReceived && !this._perkAllowancesReceived) {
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
    let parser = e.getParser();
    if (this._chatHistoryBuffer != null && !this._roomChangeInserted) {
      this._chatHistoryBuffer.insertRoomChange(parser.data);
    }
    this._roomChangeInserted = true;
    if (parser.chatSettings != null) {
      this._roomFloodSensitivity = parser.chatSettings.floodSensitivity;
      this.refreshEffectiveChatSettings();
    }
    this._chatFlowStage?.refreshSettings();
  }, "onGuestRoomData");
  onRoomEnter = __name((e) => {
    this._roomChangeInserted = false;
    this.clear();
  }, "onRoomEnter");
  onRoomChatSettings = __name((e) => {
    let chatSettings = e.getParser().chatSettings;
    this._roomFloodSensitivity =
      chatSettings != null ? chatSettings.floodSensitivity : RoomChatSettings.FLOOD_FILTER_NORMAL;
    this.refreshEffectiveChatSettings();
    if (this._isInRoom && this._chatFlowStage != null) {
      this._chatFlowStage.refreshSettings();
    }
  }, "onRoomChatSettings");
  onAccountPreferences = __name((e) => {
    let parser = e.getParser();
    this._preferedChatStyle = parser.preferedChatStyle;
    this._chatFontSizeMode = this.clampChatFontSizeMode(parser.wiredUiStyle);
    this._chatMode = this.sanitizeChatMode(parser.chatMode);
    this._chatBubbleWidth = this.sanitizeChatBubbleWidth(parser.chatBubbleWidth);
    this._chatScrollSpeed = this.sanitizeChatScrollSpeed(parser.chatScrollSpeed);
    this.refreshEffectiveChatSettings();
    if (this._isInRoom && this._chatFlowStage != null) {
      this._chatFlowStage.refreshSettings();
    }
  }, "onAccountPreferences");
};
