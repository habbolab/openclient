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
  _isChatFlowVisible = true;
  _isHistoryPulldownEnabled = true;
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
  constructor(context, flags = 0, assetLibraryCollection = null) {
    super(context, flags, assetLibraryCollection);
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
      this.chatFlowVisible = this._isChatFlowVisible;
      this.historyPulldownEnabled = this._isHistoryPulldownEnabled;
    }
  }
  set chatFlowVisible(isChatFlowVisible) {
    this._isChatFlowVisible = isChatFlowVisible;
    let rootDisplayObject = this._chatFlowViewer?.rootDisplayObject;
    if (rootDisplayObject != null) {
      rootDisplayObject.visible = isChatFlowVisible;
    }
  }
  set historyPulldownEnabled(isHistoryPulldownEnabled) {
    this._isHistoryPulldownEnabled = isHistoryPulldownEnabled;
    if (this._chatHistoryPulldown != null) {
      this._chatHistoryPulldown.enabled = isHistoryPulldownEnabled;
    }
  }
  roomLeft() {
    this._isChatFlowVisible = true;
    this._isHistoryPulldownEnabled = true;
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
    let textColor = chatStyle.textFormat?.color != null ? Number(chatStyle.textFormat.color) : 0;
    chatItem.tableTabMarkupEnabled = chatStyle.isNotification && ChatMarkup.hasTableTabMarkup(chatItem.text);
    if (chatStyle.isNotification) {
      chatItem.text = ChatMarkup.applyToElements(chatItem.text, textColor, chatItem.tableTabMarkupEnabled);
    }
    chatItem.text = ChatMarkup.applyColourToChat(chatItem.text, textColor);
  }
  insertChat(chatItem) {
    if (!this._perkAllowancesReceived || this._chatHistoryBuffer == null || this._chatFlowStage == null) return;
    let style = this.chatStyleLibrary?.getStyle(chatItem.style);
    if (style == null) return;
    this.fixHtml(chatItem, style);
    this._chatHistoryBuffer.insertChat(chatItem);
    let chatBubble;
    try {
      chatBubble = this._chatBubbleFactory?.getNewChatBubble(chatItem) ?? null;
    } catch (error) {
      if ((typeof error == "object" && error != null && "errorID" in error ? Number(error.errorID) : -1) === 2015)
        return;
      throw error;
    }
    let position = this._chatFlowStage.insertBubble(chatBubble);
    this._chatFlowViewer?.insertBubble(chatBubble, position);
  }
  getScreenPointFromRoomLocation(roomId, vector3d) {
    let stage = this._chatFlowViewer?.rootDisplayObject?.stage ?? null;
    if (this._roomEngine == null || this._chatFlowViewer == null || stage == null) return HabboFreeFlowChat.ZERO_POINT;
    let canvasId = (this.flags & 1) !== 0 ? 1 : -1;
    let roomCanvasGeometry = this._roomEngine.getRoomCanvasGeometry(roomId, canvasId);
    let canvasScale = this._roomEngine.getRoomCanvasScale(roomId, canvasId);
    if (this._roomEngine.getRoomCanvasIsFlipped(roomId, canvasId)) {
      canvasScale = -canvasScale;
    }
    let screenX = (stage.stageWidth * canvasScale) / 2;
    let screenY = (stage.stageHeight * canvasScale) / 2;
    if (roomCanvasGeometry != null && vector3d != null) {
      let screenPoint = roomCanvasGeometry.getScreenPoint(vector3d);
      if (screenPoint != null) {
        screenX += screenPoint.x * canvasScale;
        screenY += screenPoint.y * canvasScale;
        let roomCanvasScreenOffset = this._roomEngine.getRoomCanvasScreenOffset(roomId, canvasId);
        if (roomCanvasScreenOffset != null) {
          screenX += roomCanvasScreenOffset.x;
          screenY += roomCanvasScreenOffset.y;
        }
      }
    }
    return new FlashPoint(screenX, screenY);
  }
  get chatFlowViewer() {
    return this._chatFlowViewer;
  }
  getRoomCanvasScreenOffset(roomId) {
    return this._roomEngine?.getRoomCanvasScreenOffset(roomId) ?? null;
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
  disableRoomMouseEventsLeftOfX(x) {
    if (this._roomEngine != null) {
      this._roomEngine.mouseEventsDisabledLeftToX = x;
    }
  }
  selectAvatarWithChatItem(chatItem) {
    this.selectAvatar(chatItem.roomId, chatItem.userId);
  }
  selectAvatar(roomId, userId) {
    if (this._roomUI == null || userId < 0) return;
    this._roomUI.desktop?.processWidgetMessage(
      new RoomWidgetRoomObjectMessage(
        RoomWidgetRoomObjectMessage.GET_OBJECT_INFO,
        userId,
        RoomObjectCategoryEnum.OBJECT_CATEGORY_USER,
      ),
    );
    this._roomEngine?.selectAvatar(roomId, userId);
    let session = this._roomSessionManager?.getSession(roomId) ?? null;
    let userDataByIndex = session?.userDataManager.getUserDataByIndex(userId) ?? null;
    if (session != null && userDataByIndex != null) {
      let userData = session.userDataManager.getUserDataByIndex(userId);
      if (userData != null && this._moderation != null) {
        this._moderation.userSelected(userDataByIndex.webID, userData.name);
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
  set lineByLineChatMode(enabled) {
    this.chatMode = enabled ? RoomChatSettings.CHAT_MODE_LINE_BY_LINE : RoomChatSettings.CHAT_MODE_FREE_FLOW;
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
  set chatFontSizeMode(mode) {
    this._chatFontSizeMode = this.clampChatFontSizeMode(mode);
    this._communication?.connection.send(
      new SetChatStylePreferenceComposer(this._preferedChatStyle, this._chatFontSizeMode),
    );
  }
  get chatMode() {
    return this._chatMode;
  }
  set chatMode(chatMode) {
    this.updateChatPreferences(chatMode, this._chatBubbleWidth, this._chatScrollSpeed);
  }
  get chatBubbleWidth() {
    return this._chatBubbleWidth;
  }
  set chatBubbleWidth(chatBubbleWidth) {
    this.updateChatPreferences(this._chatMode, chatBubbleWidth, this._chatScrollSpeed);
  }
  get chatScrollSpeed() {
    return this._chatScrollSpeed;
  }
  set chatScrollSpeed(chatScrollSpeed) {
    this.updateChatPreferences(this._chatMode, this._chatBubbleWidth, chatScrollSpeed);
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
  clampChatFontSizeMode(mode) {
    return mode < HabboFreeFlowChat.CHAT_FONT_SIZE_MODE_MIN
      ? HabboFreeFlowChat.CHAT_FONT_SIZE_MODE_MIN
      : mode > HabboFreeFlowChat.CHAT_FONT_SIZE_MODE_MAX
        ? HabboFreeFlowChat.CHAT_FONT_SIZE_MODE_MAX
        : mode;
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
  sanitizeChatMode(chatMode) {
    switch (chatMode) {
      case RoomChatSettings.CHAT_MODE_FREE_FLOW:
      case RoomChatSettings.CHAT_MODE_LINE_BY_LINE:
        return chatMode;
      default:
        return RoomChatSettings.CHAT_MODE_FREE_FLOW;
    }
  }
  sanitizeChatBubbleWidth(chatBubbleWidth) {
    switch (chatBubbleWidth) {
      case RoomChatSettings.CHAT_BUBBLE_WIDTH_WIDE:
      case RoomChatSettings.CHAT_BUBBLE_WIDTH_NORMAL:
      case RoomChatSettings.CHAT_BUBBLE_WIDTH_THIN:
        return chatBubbleWidth;
      default:
        return RoomChatSettings.CHAT_BUBBLE_WIDTH_NORMAL;
    }
  }
  sanitizeChatScrollSpeed(chatScrollSpeed) {
    switch (chatScrollSpeed) {
      case RoomChatSettings.CHAT_SCROLL_SPEED_FAST:
      case RoomChatSettings.CHAT_SCROLL_SPEED_NORMAL:
      case RoomChatSettings.CHAT_SCROLL_SPEED_SLOW:
        return chatScrollSpeed;
      default:
        return RoomChatSettings.CHAT_SCROLL_SPEED_NORMAL;
    }
  }
  clear() {
    this._chatFlowStage?.clear();
  }
  static createNineSliceSprite(scale9Grid, bitmapData) {
    return create9SliceSprite(scale9Grid, bitmapData);
  }
  static createManualNineSliceSprite(scale9Grid, bitmapData) {
    return new ManualNineSliceSprite(scale9Grid, bitmapData);
  }
  toggleVisibility() {
    if (!(!this._perkAllowancesReceived || this._chatHistoryPulldown == null)) {
      this._chatHistoryPulldown.toggleHistoryVisibility();
    }
  }
  set visible(visible) {
    if (this._chatHistoryPulldown != null) {
      this._chatHistoryPulldown.visible = visible;
    }
  }
  isNotificationStyle(styleId) {
    let style = this.chatStyleLibrary?.getStyle(styleId);
    return style != null && style.isNotification;
  }
  get toolbar() {
    return this._toolbar;
  }
  createPreviewBitmap(userName, styleId) {
    let style = this.chatStyleLibrary?.getStyle(styleId);
    if (style == null) return null;
    let roomSessionChatEvent = new RoomSessionChatEvent(
      RoomSessionChatEvent.ROOM_SESSION_CHAT_EVENT,
      null,
      -1,
      "",
      RoomSessionChatEvent.CHAT_TYPE_SPEAK,
    );
    let chatItem = new ChatItem(roomSessionChatEvent, getTimer(), null, 0, null, null, null, userName);
    return this.renderPreviewBubble(chatItem, style, userName, null, (bubble, bitmapData) =>
      bubble.drawToBitmap(bitmapData),
    );
  }
  createNamePreviewBitmap(userName, styleId, width, roomId) {
    let session = roomId == null ? null : this._roomSessionManager?.getSession(roomId);
    let style = this._chatBubbleFactory?.chatStyleLibrary?.getStyle(styleId);
    if ((roomId != null && session == null) || !(style instanceof ChatStyle) || !this._chatBubbleFactory) return null;
    let roomSessionChatEvent = new RoomSessionChatEvent(
      RoomSessionChatEvent.ROOM_SESSION_CHAT_EVENT,
      session ?? null,
      session?.ownUserRoomId ?? 0,
      "\u2026",
      RoomSessionChatEvent.CHAT_TYPE_SPEAK,
      styleId,
    );
    let chatItem =
      session == null
        ? new ChatItem(
            roomSessionChatEvent,
            getTimer(),
            null,
            0,
            null,
            null,
            this._sessionDataManager?.figure || null,
            userName,
          )
        : new ChatItem(roomSessionChatEvent, getTimer());
    let escapedName = userName.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
    let newChatBubble = this._chatBubbleFactory.getNewChatBubble(chatItem, true, { senderName: escapedName, width });
    let bitmapData = null;
    try {
      newChatBubble.repositionPointer(newChatBubble.width >> 1);
      bitmapData = new BitmapData(newChatBubble.width, newChatBubble.height, true, 0);
      newChatBubble.visible = true;
      bitmapData.draw(newChatBubble);
      return bitmapData;
    } catch (error) {
      throw (bitmapData?.dispose(), error);
    } finally {
      newChatBubble.dispose();
    }
  }
  createChatMessagePreviewBitmap(text, userName, styleId, chatType, chatBubbleWidthOverride) {
    let style = this.chatStyleLibrary?.getStyle(styleId);
    if (style == null) return null;
    let roomSessionChatEvent = new RoomSessionChatEvent(
      RoomSessionChatEvent.ROOM_SESSION_CHAT_EVENT,
      null,
      -1,
      text,
      chatType,
      styleId,
      null,
      -1,
      chatBubbleWidthOverride,
      userName == null,
    );
    let chatItem = new ChatItem(roomSessionChatEvent, getTimer(), null, 0, null, null, null, userName);
    this.fixHtml(chatItem, style);
    return this.renderPreviewBubble(chatItem, style, userName, style.iconImage, (bubble, bitmapData) => {
      bubble.visible = true;
      bitmapData.draw(bubble);
    });
  }
  renderPreviewBubble(chatItem, style, userName, face, drawBubble) {
    let freeFlowPooledChatBubble = new FreeFlowPooledChatBubble(this);
    freeFlowPooledChatBubble.chatItem = chatItem;
    freeFlowPooledChatBubble.face = face;
    freeFlowPooledChatBubble.style = style;
    let bitmapData = null;
    try {
      freeFlowPooledChatBubble.recreate(userName, 0, false);
      bitmapData = new BitmapData(freeFlowPooledChatBubble.width, freeFlowPooledChatBubble.height, true, 0);
      drawBubble(freeFlowPooledChatBubble, bitmapData);
      return bitmapData;
    } catch (error) {
      throw (bitmapData?.dispose(), error);
    } finally {
      freeFlowPooledChatBubble.dispose();
    }
  }
  recycleChatBubble(chatBubble) {
    chatBubble.unregister();
    this._chatBubbleFactory?.recycle(chatBubble);
  }
  createLinkEvent(link) {
    this.context.createLinkEvent(link);
  }
  onPerkAllowances = __name((event) => {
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
  onGuestRoomData = __name((event) => {
    let parser = event.getParser();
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
  onRoomEnter = __name((event) => {
    this._roomChangeInserted = false;
    this.clear();
  }, "onRoomEnter");
  onRoomChatSettings = __name((event) => {
    let chatSettings = event.getParser().chatSettings;
    this._roomFloodSensitivity =
      chatSettings != null ? chatSettings.floodSensitivity : RoomChatSettings.FLOOD_FILTER_NORMAL;
    this.refreshEffectiveChatSettings();
    if (this._isInRoom && this._chatFlowStage != null) {
      this._chatFlowStage.refreshSettings();
    }
  }, "onRoomChatSettings");
  onAccountPreferences = __name((event) => {
    let parser = event.getParser();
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
