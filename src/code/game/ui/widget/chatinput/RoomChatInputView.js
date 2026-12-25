var RoomChatInputView = class RoomChatInputView {
  constructor(widget) {
    this._widget = widget;
    this._isGameSession = this.widget.handler.container?.roomSession?.isGameSession === true;
    this._chatModeIdWhisper =
      this.widget.localizations?.getLocalization("widgets.chatinput.mode.whisper", ":tell") ?? ":tell";
    this._chatModeIdShout =
      this.widget.localizations?.getLocalization("widgets.chatinput.mode.shout", ":shout") ?? ":shout";
    this._chatModeIdSpeak =
      this.widget.localizations?.getLocalization("widgets.chatinput.mode.speak", ":speak") ?? ":speak";
    this._roomChatInputViewTypingTimer = new Timer(1e3, 1);
    this._roomChatInputViewTypingTimer.addEventListener(TimerEvent.TIMER_COMPLETE, this.onTypingTimerCompleteBound);
    this._idleTimer = new Timer(1e4, 1);
    this._idleTimer.addEventListener(TimerEvent.TIMER_COMPLETE, this.onIdleTimerCompleteBound);
    this._isNoobUser =
      !this._isGameSession &&
      (this.sessionDataManager?.isNoob === true || this.sessionDataManager?.isRealNoob === true);
    if (this._isNoobUser) {
      let config = this.widget.handler.container?.config;
      if (config?.getProperty("nux.chat.reminder.shown") !== "1") {
        let integer = config?.getInteger?.("nux.noob.chat.reminder.delay", 240) ?? 240;
        this._nuxIdleTimer = new Timer(integer * 1e3, 1);
        this._nuxIdleTimer.addEventListener(TimerEvent.TIMER_COMPLETE, this.onNuxIdleTimerComplete);
        this._nuxIdleTimer.start();
      }
    }
    this._placeholderTextFormat = new FlashTextFormat(null, null, 10066329, null, true, false);
    this.createWindow();
  }
  static {
    __name(this, "RoomChatInputView");
  }
  static MARGIN_H = 12;
  static TOOLBAR_EXTRA_H = 100;
  static CHAT_HELP_INTERNAL_CLIENT_LINK = "habbopages/chat/commands";
  static HABBICONS_OPEN_INTERNAL_CLIENT_LINK = "habbicons/open";
  static GAME_SESSION_MAX_WIDTH = 260;
  static GAME_SESSION_MARGIN = 10;
  _isGameSession;
  _window = null;
  _inputField = null;
  _inputBorder = null;
  _blockText = null;
  _helpbutton = null;
  _helpbuttonShowHoverRegion = null;
  _mouseOverHelpButton = false;
  _bubblecont = null;
  _chatStyleMenuContainer = null;
  _habbiconMenu = null;
  _chatExtraButton = null;
  _chatExtraSetIcon = null;
  _habbiconButtonSetIconBitmap = null;
  _habbiconButtonSetIconCollectionId = 0;
  _habbiconButtonController = null;
  _habbiconAssetsListenerRegistered = false;
  _habbiconUnseenCounter = null;
  _habbiconSelector = null;
  _chatModeIdShout;
  _chatModeIdWhisper;
  _chatModeIdSpeak;
  _showingPlaceholderText = false;
  _placeholderTextFormat;
  _isTyping = false;
  _typingStatusSent = false;
  _roomChatInputViewTypingTimer;
  _idleTimer;
  _nuxIdleTimer = null;
  _lastInputText = "";
  _removeDimmerTimer = null;
  _isNoobUser = false;
  _chatReminderTimer = null;
  _chatReminderCount = 0;
  _helpButtonHideTimer = null;
  _chatStyleSelector = null;
  onTypingTimerCompleteBound = __name((timerEvent) => {
    this.onTypingTimerComplete(timerEvent);
  }, "onTypingTimerCompleteBound");
  onIdleTimerCompleteBound = __name((timerEvent) => {
    this.onIdleTimerComplete(timerEvent);
  }, "onIdleTimerCompleteBound");
  onNuxIdleTimerComplete = __name((timerEvent) => {
    this.handleNuxIdleTimerComplete(timerEvent);
  }, "onNuxIdleTimerComplete");
  onChatReminderTimerBound = __name((timerEvent) => {
    this.onChatReminderTimer(timerEvent);
  }, "onChatReminderTimerBound");
  onRemoveDimmerBound = __name((timerEvent) => {
    this.onRemoveDimmer(timerEvent);
  }, "onRemoveDimmerBound");
  updatePositionBound = __name(() => {
    this.updatePosition();
  }, "updatePositionBound");
  windowMouseEventProcessorBound = __name((windowEvent = null, windowModel = null) => {
    this.windowMouseEventProcessor(windowEvent, windowModel);
  }, "windowMouseEventProcessorBound");
  windowKeyEventProcessorBound = __name((windowEvent = null, windowModel = null) => {
    this.windowKeyEventProcessor(windowEvent, windowModel);
  }, "windowKeyEventProcessorBound");
  keyUpHandlerBound = __name((windowKeyboardEvent) => {
    this.keyUpHandler(windowKeyboardEvent);
  }, "keyUpHandlerBound");
  onInputChangedBound = __name((windowEvent) => {
    this.onInputChanged(windowEvent);
  }, "onInputChangedBound");
  onInputHoverRegionMouseEventBound = __name((windowMouseEvent) => {
    this.onInputHoverRegionMouseEvent(windowMouseEvent);
  }, "onInputHoverRegionMouseEventBound");
  onHelpButtonMouseEventBound = __name((windowMouseEvent) => {
    this.onHelpButtonMouseEvent(windowMouseEvent);
  }, "onHelpButtonMouseEventBound");
  onHelpButtonHideTimer = __name((timerEvent) => {
    this.handleHelpButtonHideTimer(timerEvent);
  }, "onHelpButtonHideTimer");
  get window() {
    return this._window;
  }
  get isGameSession() {
    return this._isGameSession;
  }
  hide() {
    if (this._window != null) {
      this._window.visible = false;
    }
    if (this._isGameSession && this._inputField != null) {
      this._inputField.context?.getWindowServices().getFocusManagerService().removeFocusWindow(this._inputField);
      this._inputField.unfocus();
    }
  }
  show() {
    if (this._window != null) {
      this._window.visible = true;
    }
    if (this._isGameSession && this._inputField != null) {
      this._inputField.context?.getWindowServices().getFocusManagerService().registerFocusWindow(this._inputField);
    }
  }
  dispose() {
    if (this._isNoobUser) {
      this.widget.windowManager?.hideHint();
      this.widget.windowManager?.unregisterHintWindow("nux_chat_reminder");
    }
    this.unregisterHabbiconButtonListeners();
    this.unregisterHabbiconAssetsListener();
    this.clearHabbiconButtonSetIcon();
    if (this._inputField != null) {
      let windowMouseEventProcessorBound = this.windowMouseEventProcessorBound;
      let windowKeyEventProcessorBound = this.windowKeyEventProcessorBound;
      let keyUpHandlerBound = this.keyUpHandlerBound;
      let onInputChangedBound = this.onInputChangedBound;
      let onInputHoverRegionMouseEventBound = this.onInputHoverRegionMouseEventBound;
      this._inputField.removeEventListener(WindowMouseEvent.DOWN, windowMouseEventProcessorBound);
      this._inputField.removeEventListener(WindowEvent.WINDOW_EVENT_FOCUSED, windowMouseEventProcessorBound);
      this._inputField.removeEventListener(WindowKeyboardEvent.WINDOW_EVENT_KEY_DOWN, windowKeyEventProcessorBound);
      this._inputField.removeEventListener(WindowKeyboardEvent.WINDOW_EVENT_KEY_UP, keyUpHandlerBound);
      this._inputField.removeEventListener(WindowEvent.WINDOW_EVENT_CHANGE, onInputChangedBound);
      this._inputField.removeEventListener(WindowMouseEvent.OVER, onInputHoverRegionMouseEventBound);
      this._inputField.removeEventListener(WindowMouseEvent.OUT, onInputHoverRegionMouseEventBound);
      this._inputField = null;
    }
    this._inputBorder = null;
    this._blockText = null;
    if (this._helpbutton != null) {
      let onHelpButtonMouseEventBound = this.onHelpButtonMouseEventBound;
      this._helpbutton.removeEventListener(WindowMouseEvent.CLICK, onHelpButtonMouseEventBound);
      this._helpbutton.removeEventListener(WindowMouseEvent.OVER, onHelpButtonMouseEventBound);
      this._helpbutton.removeEventListener(WindowMouseEvent.OUT, onHelpButtonMouseEventBound);
      this._helpbutton = null;
    }
    if (this._helpbuttonShowHoverRegion != null) {
      let onInputHoverRegionMouseEventBound = this.onInputHoverRegionMouseEventBound;
      this._helpbuttonShowHoverRegion.removeEventListener(WindowMouseEvent.OVER, onInputHoverRegionMouseEventBound);
      this._helpbuttonShowHoverRegion.removeEventListener(WindowMouseEvent.OUT, onInputHoverRegionMouseEventBound);
      this._helpbuttonShowHoverRegion = null;
    }
    this._chatExtraButton?.removeEventListener(WindowMouseEvent.CLICK, this.onHabbiconButtonMouseEvent);
    this._chatExtraButton = null;
    this._chatExtraSetIcon = null;
    this._habbiconUnseenCounter = null;
    this._habbiconSelector?.dispose();
    this._habbiconSelector = null;
    this._bubblecont?.dispose();
    this._bubblecont = null;
    this._roomChatInputViewTypingTimer?.reset();
    this._roomChatInputViewTypingTimer?.removeEventListener(TimerEvent.TIMER_COMPLETE, this.onTypingTimerCompleteBound);
    this._roomChatInputViewTypingTimer = null;
    this._idleTimer?.reset();
    this._idleTimer?.removeEventListener(TimerEvent.TIMER_COMPLETE, this.onIdleTimerCompleteBound);
    this._idleTimer = null;
    this._nuxIdleTimer?.reset();
    this._nuxIdleTimer?.removeEventListener(TimerEvent.TIMER_COMPLETE, this.onNuxIdleTimerComplete);
    this._nuxIdleTimer = null;
    this._chatReminderTimer?.reset();
    this._chatReminderTimer?.removeEventListener(TimerEvent.TIMER, this.onChatReminderTimerBound);
    this._chatReminderTimer = null;
    this._removeDimmerTimer?.reset();
    this._removeDimmerTimer?.removeEventListener(TimerEvent.TIMER_COMPLETE, this.onRemoveDimmerBound);
    this._removeDimmerTimer = null;
    this.stopHelpButtonHideTimer();
    this._chatStyleMenuContainer = null;
    this._chatStyleSelector?.dispose();
    this._chatStyleSelector = null;
    this._habbiconMenu = null;
    if (this._window != null) {
      this._window.procedure = null;
      this._window.removeEventListener(WindowEvent.WINDOW_EVENT_PARENT_RESIZED, this.updatePositionBound);
      this._window.removeEventListener(WindowEvent.WINDOW_EVENT_PARENT_ADDED, this.updatePositionBound);
      this._window.dispose();
    }
    this._window = null;
    this._widget = null;
  }
  release() {
    this._roomChatInputViewTypingTimer?.reset();
    this._idleTimer?.reset();
    this._isTyping = false;
    this._typingStatusSent = false;
    this.stopHelpButtonHideTimer();
  }
  createWindow() {
    if (this._bubblecont != null) return;
    let assetName = this._isGameSession ? "chatinput_game_window" : "chatinput_window_new";
    let content = this.widget.assets?.getAssetByName(assetName)?.content;
    if (content == null) return;
    let builtWindow = this.widget.windowManager?.buildFromXML(content, this._isGameSession ? 2 : 1);
    this._window = WindowTypeGuards.isWindowContainer(builtWindow) ? builtWindow : null;
    if (
      this._window != null &&
      ((this._window.width = this._window.desktop.width),
      (this._window.height = this._window.desktop.height),
      this._window.invalidate(),
      (this._window.procedure = this.chatInputWindowProcedure),
      (this._chatStyleMenuContainer = this._window.findChildByName("chatstyles_menu")),
      (this._habbiconMenu = this._window.findChildByName("habbicon_menu")),
      (this._bubblecont = this._window.findChildByName("bubblecont")),
      this._bubblecont != null)
    ) {
      this._bubblecont.tags.push("room_widget_chatinput");
      this._inputField = this._bubblecont.findChildByName("chat_input");
      this._inputBorder = this._bubblecont.findChildByName("input_border");
      this._chatExtraButton = this._bubblecont.findChildByName("chat_extra_button");
      this._chatExtraSetIcon = this._bubblecont.findChildByName("chat_extra_set_icon");
      if (this._chatExtraSetIcon != null) {
        this._chatExtraSetIcon.visible = false;
      }
      if (this._chatExtraButton != null) {
        this._chatExtraButton.visible = this.habbiconsEnabled();
        this._chatExtraButton.addEventListener(WindowMouseEvent.CLICK, this.onHabbiconButtonMouseEvent);
      }
      this._blockText = this._bubblecont.findChildByName("block_text");
      this._helpbuttonShowHoverRegion = this._bubblecont.findChildByName("helpbutton_show_hover_region");
      if (this._helpbuttonShowHoverRegion != null) {
        let onInputHoverRegionMouseEventBound = this.onInputHoverRegionMouseEventBound;
        this._helpbuttonShowHoverRegion.addEventListener(WindowMouseEvent.OVER, onInputHoverRegionMouseEventBound);
        this._helpbuttonShowHoverRegion.addEventListener(WindowMouseEvent.OUT, onInputHoverRegionMouseEventBound);
      }
      this.updatePosition();
      if (this._inputField != null) {
        if (this._inputField instanceof TextFieldController) {
          this._inputField.textField.nativeInputMode = "composer";
        }
        this._inputField.setParamFlag(HabboWindowParam.INPUT_EVENT_PROCESSOR, true);
        this._inputField.addEventListener(WindowMouseEvent.DOWN, this.windowMouseEventProcessorBound);
        this._inputField.addEventListener(WindowEvent.WINDOW_EVENT_FOCUSED, this.windowMouseEventProcessorBound);
        this._inputField.addEventListener(WindowKeyboardEvent.WINDOW_EVENT_KEY_DOWN, this.windowKeyEventProcessorBound);
        this._inputField.addEventListener(WindowKeyboardEvent.WINDOW_EVENT_KEY_UP, this.keyUpHandlerBound);
        this._inputField.addEventListener(WindowEvent.WINDOW_EVENT_CHANGE, this.onInputChangedBound);
        this._inputField.addEventListener(WindowMouseEvent.OVER, this.onInputHoverRegionMouseEventBound);
        this._inputField.addEventListener(WindowMouseEvent.OUT, this.onInputHoverRegionMouseEventBound);
      }
      this._showingPlaceholderText = true;
      this._inputField?.setTextFormat(this._placeholderTextFormat);
      this._lastInputText = "";
      this._window.addEventListener(WindowEvent.WINDOW_EVENT_PARENT_RESIZED, this.updatePositionBound);
      this._window.addEventListener(WindowEvent.WINDOW_EVENT_PARENT_ADDED, this.updatePositionBound);
      this.createOrUpdateChatStylesView();
      this.createOrUpdateHabbiconSelector();
      this.updateHabbiconUnseenCounter();
      this.createAndAttachDimmerWindow();
      this._helpbutton = this._window.findChildByName("helpbutton");
      if (this._helpbutton != null) {
        let onHelpButtonMouseEventBound = this.onHelpButtonMouseEventBound;
        this._helpbutton.addEventListener(WindowMouseEvent.CLICK, onHelpButtonMouseEventBound);
        this._helpbutton.addEventListener(WindowMouseEvent.OVER, onHelpButtonMouseEventBound);
        this._helpbutton.addEventListener(WindowMouseEvent.OUT, onHelpButtonMouseEventBound);
        this._helpbutton.visible = false;
      }
    }
  }
  createOrUpdateChatStylesView() {
    if (this._isGameSession) return;
    if (
      this.customChatStylesEnabled() &&
      this.widget.handler.container?.roomSession?.isGameSession !== true &&
      this.widget.handler.container?.freeFlowChat?.chatStyleLibrary != null
    ) {
      let sessionDataManager = this.sessionDataManager;
      let freeFlowChat = this.widget.handler.container?.freeFlowChat;
      if (sessionDataManager == null || freeFlowChat == null || freeFlowChat.chatStyleLibrary == null) return;
      let styleIds = [];
      let disabledStyleIds = this.widget.roomUi?.getProperty("disabled.custom.chat.styles", "").split(",") ?? [];
      let isEmployee = sessionDataManager.hasSecurity?.(SecurityLevelEnum.EMPLOYEE) === true;
      for (let styleId of freeFlowChat.chatStyleLibrary.getStyleIds()) {
        let style = freeFlowChat.chatStyleLibrary.getStyle(styleId);
        if (!(style == null || style.isSystemStyle)) {
          if (this.isNftChatStyle(styleId)) {
            if (sessionDataManager.hasNftChatStyle?.(styleId) === true) {
              styleIds.push(styleId);
            }
            continue;
          }
          if (this.isStaticStyle(styleId) && !style.purchasable) {
            if (style.isStaffOverrideable && isEmployee) {
              styleIds.push(styleId);
              continue;
            }
            if (style.isAmbassadorOnly && (isEmployee || sessionDataManager.isAmbassador === true)) {
              styleIds.push(styleId);
              continue;
            }
            if (disabledStyleIds.includes(styleId.toString())) continue;
            if (style.isHcOnly && sessionDataManager.hasClub === true) {
              styleIds.push(styleId);
              continue;
            }
            if (!style.isHcOnly && !style.isAmbassadorOnly) {
              styleIds.push(styleId);
              continue;
            }
          }
          if (sessionDataManager.hasPurchasableChatStyle?.(styleId) === true) {
            styleIds.push(styleId);
          }
        }
      }
      this.createChatStyleSelectorMenuItems(styleIds);
      return;
    }
    let chatInputContainer = this._bubblecont?.findChildByName("chat_input_container");
    if (WindowTypeGuards.isItemListWindow(chatInputContainer)) {
      chatInputContainer.removeListItemAt(0);
    }
  }
  isNftChatStyle(styleId) {
    return styleId >= 1e3 && styleId <= 9999;
  }
  isStaticStyle(styleId) {
    return styleId < 1e3;
  }
  customChatStylesEnabled() {
    return this.widget.roomUi?.getBoolean("custom.chat.styles.enabled") === true;
  }
  createAndAttachDimmerWindow() {
    if (this._isGameSession || !RoomEnterEffect.isRunning() || this._bubblecont == null) return;
    let window = this.widget.windowManager?.createWindow(
      "chat_dimmer",
      "",
      HabboWindowType.BORDER,
      HabboWindowStyle.BLACK,
      HabboWindowParam.RELATIVE_HORIZONTAL_SCALE_STRECH |
        HabboWindowParam.RELATIVE_VERTICAL_SCALE_STRECH |
        HabboWindowParam.INPUT_EVENT_PROCESSOR,
      new FlashRectangle(0, 0, this._bubblecont.width, this._bubblecont.height),
      null,
      0,
    );
    if (window != null) {
      window.color = 0;
      window.blend = 0.3;
      this._bubblecont.addChild(window);
      this._bubblecont.invalidate();
      if (this._removeDimmerTimer == null) {
        this._removeDimmerTimer = new Timer(RoomEnterEffect.totalRunningTime, 1);
        this._removeDimmerTimer.addEventListener(TimerEvent.TIMER_COMPLETE, this.onRemoveDimmerBound);
        this._removeDimmerTimer.start();
      }
    }
  }
  onRemoveDimmer(timerEvent) {
    this._removeDimmerTimer?.removeEventListener(TimerEvent.TIMER_COMPLETE, this.onRemoveDimmerBound);
    this._removeDimmerTimer = null;
    let chatDimmer = this._bubblecont?.findChildByName("chat_dimmer");
    if (chatDimmer != null && this._bubblecont != null) {
      this._bubblecont.removeChild(chatDimmer);
      this.widget.windowManager?.destroy(chatDimmer);
    }
  }
  updatePosition(event = null) {
    if (this._window == null || this._bubblecont == null) return;
    this._window.width = this._window.desktop.width;
    this._window.height = this._window.desktop.height;
    if (this._isGameSession) {
      this._bubblecont.width = Math.min(
        RoomChatInputView.GAME_SESSION_MAX_WIDTH,
        Math.max(90, this._window.desktop.width - 2 * RoomChatInputView.GAME_SESSION_MARGIN),
      );
      let chatInputContainer = this._bubblecont.findChildByName("chat_input_container");
      if (chatInputContainer != null) {
        chatInputContainer.width = this._bubblecont.width;
      }
      if (this._inputBorder != null) {
        this._inputBorder.width = this._bubblecont.width;
      }
      if (this._inputField != null) {
        this._inputField.width = this._bubblecont.width - 14;
      }
      if (this._blockText != null) {
        this._blockText.width = this._bubblecont.width - 14;
      }
      this._bubblecont.x = Math.floor((this._window.desktop.width - this._bubblecont.width) / 2);
      this._bubblecont.y =
        this._window.desktop.height - this._bubblecont.height - RoomChatInputView.GAME_SESSION_MARGIN;
      return;
    }
    let toolBarWidth = this.widget.getToolBarWidth();
    let friendBarWidth = this.widget.getFriendBarWidth();
    let centeredX = this._window.desktop.width / 2 - this._bubblecont.width / 2;
    let targetX = 0;
    let requiredWidth = this._bubblecont.width + RoomChatInputView.MARGIN_H;
    if (
      this._window.desktop.width - toolBarWidth - friendBarWidth > requiredWidth &&
      centeredX >= toolBarWidth + RoomChatInputView.MARGIN_H + RoomChatInputView.TOOLBAR_EXTRA_H &&
      centeredX + this._bubblecont.width <= this._window.desktop.width - friendBarWidth
    ) {
      targetX = centeredX;
      this._bubblecont.y = this._window.desktop.height - 104;
    } else {
      targetX = this.widget.getRoomToolsWidth() + RoomChatInputView.MARGIN_H;
      this._bubblecont.y = this._window.desktop.height - 160;
    }
    this._bubblecont.x = Math.max(centeredX, targetX);
    this._chatStyleSelector?.alignMenuToSelector();
    this._habbiconSelector?.alignToAnchor();
  }
  refreshInputAvailability() {
    if (this._window == null || this._inputField == null) return;
    let anotherFieldHasFocus = this.widget.anotherFieldHasFocus;
    this._window.visible = !anotherFieldHasFocus;
    this._inputField.editable = !anotherFieldHasFocus && !this.widget.floodBlocked;
    if (anotherFieldHasFocus) {
      this._inputField.unfocus();
      this.hideTransientSelectors();
      this.resetTypingState();
    }
  }
  resetTypingState() {
    this._isTyping = false;
    if (this._typingStatusSent) {
      this.sendTypingMessage();
    }
    this._typingStatusSent = false;
    this._roomChatInputViewTypingTimer?.reset();
    this._idleTimer?.reset();
  }
  hideFloodBlocking() {
    if (this._inputField != null) {
      this._inputField.visible = true;
      this._inputField.editable = !this.widget.anotherFieldHasFocus;
    }
    if (this._blockText != null) {
      this._blockText.visible = false;
    }
  }
  showFloodBlocking() {
    if (this._inputField != null) {
      this._inputField.visible = false;
      this._inputField.editable = false;
    }
    if (this._blockText != null) {
      this._blockText.visible = true;
    }
  }
  updateBlockText(seconds) {
    if (this._blockText != null) {
      this._blockText.caption =
        this.widget.localizations?.registerParameter("chat.input.alert.flood", "time", `${seconds}`) ?? "";
    }
  }
  displaySpecialChatMessage(command, userName = "") {
    if (!(this.widget.anotherFieldHasFocus || this._bubblecont == null || this._inputField == null)) {
      this._inputField.enable();
      this._inputField.selectable = true;
      this._inputField.text = "";
      this.setInputFieldFocus();
      this._inputField.text += `${command} `;
      if (userName.length > 0) {
        this._inputField.text += `${userName} `;
      }
      this._inputField.setSelection(this._inputField.text.length, this._inputField.text.length);
      this._lastInputText = this._inputField.text;
      if (this._lastInputText.startsWith(":")) {
        this.resetTypingState();
      }
    }
  }
  windowMouseEventProcessor(windowEvent = null, windowModel = null) {
    this.setInputFieldFocus();
    if (windowEvent?.type === WindowMouseEvent.DOWN && this._inputField != null) {
      let focusManagerService = this._inputField.context?.getWindowServices().getFocusManagerService();
      focusManagerService?.removeFocusWindow(this._inputField);
      focusManagerService?.registerFocusWindow(this._inputField);
    }
  }
  windowKeyEventProcessor(windowEvent = null, windowModel = null) {
    if (
      (this._isGameSession && this._window?.visible !== true) ||
      this._bubblecont == null ||
      this.widget.floodBlocked ||
      this.widget.anotherFieldHasFocus ||
      this.isOtherTextFieldFocused()
    )
      return;
    this.setInputFieldFocus();
    let charCode = 0;
    let shiftKey = false;
    let keyCode = 0;
    if (windowEvent instanceof WindowKeyboardEvent || windowEvent instanceof FlashKeyboardEvent) {
      charCode = windowEvent.charCode;
      shiftKey = windowEvent.shiftKey;
      keyCode = windowEvent.keyCode;
    } else return;
    if (charCode === Keyboard.SPACE) {
      this.checkSpecialKeywordForInput();
    }
    if (charCode === Keyboard.ENTER || keyCode === Keyboard.ENTER) {
      this.sendChatFromInputField(shiftKey);
      this.setButtonPressedState(true);
    }
    if (charCode === Keyboard.BACKSPACE && this._inputField != null) {
      let parts = this._inputField.text.split(" ");
      if (parts[0] === this._chatModeIdWhisper && parts.length === 3 && parts[2] === "") {
        this._inputField.text = "";
        this._lastInputText = "";
      }
    }
  }
  keyUpHandler(windowKeyboardEvent) {
    if (windowKeyboardEvent.keyCode === Keyboard.ENTER) {
      this.setButtonPressedState(false);
    }
  }
  setButtonPressedState(pressed) {}
  onInputChanged(windowEvent) {
    if (this.widget.anotherFieldHasFocus) return;
    let window = windowEvent.window;
    if (window == null) return;
    this._idleTimer?.reset();
    if (window.text.length === 0) {
      this._isTyping = false;
      this._roomChatInputViewTypingTimer?.start();
      return;
    }
    if (window.text.length > this._lastInputText.length + 1) {
      if (this.widget.allowPaste) {
        this.widget.setLastPasteTime();
      } else {
        window.text = "";
      }
    }
    this._lastInputText = window.text;
    if (this._nuxIdleTimer != null) {
      this._nuxIdleTimer.reset();
      this._nuxIdleTimer = null;
    }
    if (this._lastInputText.startsWith(":")) {
      this.resetTypingState();
      return;
    }
    if (!this._isTyping) {
      this._isTyping = true;
      this._roomChatInputViewTypingTimer?.reset();
      this._roomChatInputViewTypingTimer?.start();
    }
    this._idleTimer?.start();
  }
  checkSpecialKeywordForInput() {
    if (!(this._inputField == null || this._inputField.text === "")) {
      if (this._inputField.text === this._chatModeIdWhisper && this.widget.selectedUserName.length > 0) {
        this._inputField.text += ` ${this.widget.selectedUserName}`;
        this._inputField.setSelection(this._inputField.text.length, this._inputField.text.length);
        this._lastInputText = this._inputField.text;
      }
    }
  }
  onIdleTimerComplete(timerEvent) {
    if (this._isTyping) {
      this._typingStatusSent = false;
    }
    this._isTyping = false;
    this.sendTypingMessage();
  }
  handleNuxIdleTimerComplete(event) {
    this._nuxIdleTimer?.reset();
    this._nuxIdleTimer?.removeEventListener(TimerEvent.TIMER_COMPLETE, this.onNuxIdleTimerComplete);
    this._nuxIdleTimer = null;
    this.highlightChatInput();
  }
  onTypingTimerComplete(timerEvent) {
    this._typingStatusSent = this._isTyping;
    this.sendTypingMessage();
  }
  sendTypingMessage() {
    if (!(
      this._isGameSession ||
      this.widget.messageListener == null ||
      this.widget.floodBlocked ||
      this.widget.handler.container?.roomSession == null
    )) {
      this.widget.messageListener.processWidgetMessage(new RoomWidgetChatTypingMessage(this._isTyping));
    }
  }
  highlightChatInput() {
    if (this._inputField != null) {
      this._showingPlaceholderText = true;
      this._inputField.text = this.widget.localizations?.getLocalization("widgets.chatinput.mode.remind.noobie") ?? "";
      this._chatReminderTimer = new Timer(500);
      this._chatReminderTimer.addEventListener(TimerEvent.TIMER, this.onChatReminderTimerBound);
      this._chatReminderTimer.start();
      this.widget.windowManager?.registerHintWindow("nux_chat_reminder", this._inputField);
      this.widget.windowManager?.showHint("nux_chat_reminder");
    }
  }
  onChatReminderTimer(timerEvent) {
    this._chatReminderCount++;
    if (this.widget.mainWindow != null) {
      this.widget.mainWindow.y += this._chatReminderCount % 2 !== 0 ? -1 : 1;
    }
    if (this._chatReminderCount >= 10) {
      this._chatReminderTimer?.reset();
      this._chatReminderTimer = null;
      if (this.widget.mainWindow != null) {
        this.widget.mainWindow.y = 0;
      }
      this.chatBarReminderShown();
    }
  }
  chatBarReminderShown() {
    this.widget.handler.container?.config?.setProperty?.("nux.chat.reminder.shown", "1");
    this._chatReminderTimer?.reset();
    this.widget.windowManager?.hideHint();
    this.widget.windowManager?.unregisterHintWindow("nux_chat_reminder");
  }
  setInputFieldFocus() {
    if (!this.widget.anotherFieldHasFocus && this._inputField != null) {
      if (this._chatReminderTimer != null) {
        this.chatBarReminderShown();
      }
      if (this._showingPlaceholderText) {
        this._inputField.text = "";
        this._inputField.textColor = 0;
        let textFormat = this._inputField.getTextFormat();
        textFormat.italic = false;
        this._inputField.setTextFormat(textFormat);
        this._showingPlaceholderText = false;
        this._lastInputText = "";
      }
      this._inputField.focus();
    }
  }
  setInputFieldColor(color) {
    if (this._inputField == null) return;
    this._inputField.textColor = color;
    let textFormat = this._inputField.getTextFormat();
    textFormat.color = color;
    this._inputField.setTextFormat(textFormat);
  }
  sendChatFromInputField(shift = false) {
    if (
      (this._isGameSession && this._window?.visible !== true) ||
      this.widget.floodBlocked ||
      this.widget.anotherFieldHasFocus ||
      this._showingPlaceholderText ||
      this._inputField == null ||
      this._inputField.text === ""
    )
      return;
    let chatType =
      shift && !this._isGameSession ? RoomWidgetChatMessage.CHAT_TYPE_SHOUT : RoomWidgetChatMessage.CHAT_TYPE_SPEAK;
    let text = this._inputField.text;
    let words = text.split(" ");
    let recipientName = "";
    let remainingInput = "";
    switch (words[0]) {
      case ":dev":
        break;
      case this._chatModeIdWhisper:
        if (this._isGameSession) break;
        chatType = RoomWidgetChatMessage.CHAT_TYPE_WHISPER;
        recipientName = words[1] ?? "";
        remainingInput = `${this._chatModeIdWhisper} ${recipientName} `;
        words.shift();
        words.shift();
        break;
      case this._chatModeIdShout:
        if (this._isGameSession) break;
        chatType = RoomWidgetChatMessage.CHAT_TYPE_SHOUT;
        words.shift();
        break;
      case this._chatModeIdSpeak:
        if (this._isGameSession) break;
        chatType = RoomWidgetChatMessage.CHAT_TYPE_SPEAK;
        words.shift();
        break;
    }
    text = words.join(" ");
    let styleId = SystemChatStyleEnum.NORMAL;
    if (this.customChatStylesEnabled() && this._chatStyleSelector != null) {
      styleId = this._chatStyleSelector.selectedStyleId;
    }
    this._roomChatInputViewTypingTimer?.reset();
    this._idleTimer?.reset();
    this.widget.sendChat(text, chatType, recipientName, styleId);
    this._isTyping = false;
    if (this._typingStatusSent) {
      this.sendTypingMessage();
    }
    this._typingStatusSent = false;
    this._inputField.text = remainingInput;
    this._lastInputText = remainingInput;
  }
  isOtherTextFieldFocused() {
    return this._inputField?.focused === true
      ? false
      : this._bubblecont?.context?.getDesktopWindow().getDisplayObject()?.stage?.focus instanceof TextField;
  }
  get sessionDataManager() {
    return this.widget.handler.container?.sessionDataManager ?? null;
  }
  createChatStyleSelectorMenuItems(styleIds) {
    let styles = this._bubblecont?.findChildByName("styles");
    if (styles == null) return;
    if (this._chatStyleSelector == null) {
      this._chatStyleSelector = new ChatStyleSelector(this, styles);
      this._chatStyleSelector.gridColumns = Math.max(
        ChatStyleSelector.MIN_GRID_COLUMNS,
        Math.min(ChatStyleSelector.MAX_GRID_COLUMNS, Math.floor(styleIds.length / 6) + 1),
      );
    } else {
      this._chatStyleSelector.clear();
    }
    let chatStyleLibrary = this.widget.handler.container?.freeFlowChat?.chatStyleLibrary;
    for (let i = styleIds.length - 1; i >= 0; i--) {
      let styleId = styleIds[i];
      this._chatStyleSelector.addItem(styleId, chatStyleLibrary?.getStyle(styleId)?.selectorPreview ?? null);
    }
    this._chatStyleSelector.initSelection();
    this._chatStyleSelector.initFontSizeSelection(this.widget.handler.container?.freeFlowChat?.chatFontSizeMode ?? 0);
  }
  get widget() {
    return this._widget;
  }
  get chatStyleMenuContainer() {
    return this._chatStyleMenuContainer;
  }
  getChatInputY() {
    let chatInputContainer = this._window?.findChildByName("chat_input_container");
    if (chatInputContainer == null) return 0;
    let flashPoint = new FlashPoint();
    chatInputContainer.getGlobalPosition(flashPoint);
    return flashPoint.y;
  }
  getChatWindowElements() {
    return [this._bubblecont, this._inputField];
  }
  onHelpButtonMouseEvent(windowMouseEvent) {
    if (windowMouseEvent.type === WindowMouseEvent.CLICK) {
      this.widget.roomUi?.context?.createLinkEvent(RoomChatInputView.CHAT_HELP_INTERNAL_CLIENT_LINK);
    }
    if (windowMouseEvent.type === WindowMouseEvent.OVER) {
      if (this._helpbutton != null) {
        this._helpbutton.visible = true;
      }
      this._mouseOverHelpButton = true;
      this.stopHelpButtonHideTimer();
    } else {
      if (windowMouseEvent.type === WindowMouseEvent.OUT) {
        this._mouseOverHelpButton = false;
        this.startHelpButtonHideTimer();
      }
    }
  }
  chatInputWindowProcedure = __name((windowEvent, windowModel) => {
    if (windowEvent.type === WindowMouseEvent.CLICK) {
      this.hideSelectorsIfClickOutside(windowModel);
    } else {
      if (windowEvent.type === WindowMouseEvent.CLICK_AWAY) {
        this.hideSelectorsIfClickOutside(windowEvent.related);
      }
    }
  }, "chatInputWindowProcedure");
  hideSelectorsIfClickOutside(windowModel) {
    if (
      this._habbiconSelector?.visible &&
      !RoomChatInputView.isWindowInTree(windowModel, this._chatExtraButton) &&
      !this._habbiconSelector.containsWindow(windowModel)
    ) {
      this._habbiconSelector.hide();
      this.updateHabbiconUnseenCounter();
    }
    if (this._chatStyleSelector?.visible && !this._chatStyleSelector.containsWindow(windowModel)) {
      this._chatStyleSelector.hide();
    }
  }
  onHabbiconButtonMouseEvent = __name((windowMouseEvent) => {
    if (this.habbiconsEnabled() && windowMouseEvent.type === WindowMouseEvent.CLICK) {
      if (this._habbiconSelector != null) {
        this.hideChatStyleSelector();
        this._habbiconSelector.toggle();
        this.updateHabbiconUnseenCounter();
      } else {
        this.openHabbiconHub();
      }
    }
  }, "onHabbiconButtonMouseEvent");
  createOrUpdateHabbiconSelector() {
    if (!this.habbiconsEnabled()) {
      this._habbiconSelector?.dispose();
      this._habbiconSelector = null;
      if (this._habbiconMenu != null) {
        this._habbiconMenu.visible = false;
      }
      this.unregisterHabbiconButtonListeners();
      this.unregisterHabbiconAssetsListener();
      this.clearHabbiconButtonSetIcon();
      return;
    }
    this.registerHabbiconButtonListeners();
    this.registerHabbiconAssetsListener();
    if (this._habbiconSelector == null && this._chatExtraButton != null && this._habbiconMenu != null) {
      this._habbiconSelector = new HabbiconSelector(this, this._chatExtraButton, this._habbiconMenu);
    }
    this.updateHabbiconUnseenCounter();
    this.updateHabbiconButtonSetIcon();
  }
  openHabbiconHub() {
    if (this.habbiconsEnabled()) {
      this.habbiconController?.resetUnseenHabbicons();
      this.updateHabbiconUnseenCounter();
      this.widget.roomUi?.context?.createLinkEvent(RoomChatInputView.HABBICONS_OPEN_INTERNAL_CLIENT_LINK);
    }
  }
  hideHabbiconSelector() {
    this._habbiconSelector?.hide();
  }
  hideChatStyleSelector() {
    if (this._chatStyleSelector != null) {
      this._chatStyleSelector.hide();
    } else {
      if (this._chatStyleMenuContainer != null) {
        this._chatStyleMenuContainer.visible = false;
      }
    }
  }
  hideTransientSelectors() {
    this.hideHabbiconSelector();
    this.hideChatStyleSelector();
  }
  insertHabbiconToken(token) {
    if (!(
      this.widget.anotherFieldHasFocus ||
      !this.habbiconsEnabled() ||
      this._inputField == null ||
      token == null ||
      token.length === 0
    )) {
      this.setInputFieldFocus();
      this._inputField.text += token;
      this._inputField.setSelection(this._inputField.text.length, this._inputField.text.length);
      this._lastInputText = this._inputField.text;
    }
  }
  habbiconsEnabled() {
    return !this._isGameSession && (this._widget?.roomUi?.getBoolean("habbicons.enabled") ?? false);
  }
  onUnseenItemsUpdated = __name(() => {
    this.updateHabbiconUnseenCounter();
  }, "onUnseenItemsUpdated");
  registerHabbiconButtonListeners() {
    let habbiconController = this.habbiconController;
    if (this._habbiconButtonController !== habbiconController) {
      this.unregisterHabbiconButtonListeners();
      this._habbiconButtonController = habbiconController;
      habbiconController?.addEventListener(
        HabbiconControllerEvent.OWNED_HABBICONS_UPDATED,
        this.onHabbiconButtonDataUpdated,
      );
      habbiconController?.addEventListener(
        HabbiconControllerEvent.RECENT_HABBICONS_UPDATED,
        this.onHabbiconButtonDataUpdated,
      );
      habbiconController?.addEventListener(HabbiconControllerEvent.UNSEEN_HABBICONS_UPDATED, this.onUnseenItemsUpdated);
    }
  }
  unregisterHabbiconButtonListeners() {
    if (this._habbiconButtonController != null) {
      this._habbiconButtonController.removeEventListener(
        HabbiconControllerEvent.OWNED_HABBICONS_UPDATED,
        this.onHabbiconButtonDataUpdated,
      );
      this._habbiconButtonController.removeEventListener(
        HabbiconControllerEvent.RECENT_HABBICONS_UPDATED,
        this.onHabbiconButtonDataUpdated,
      );
      this._habbiconButtonController.removeEventListener(
        HabbiconControllerEvent.UNSEEN_HABBICONS_UPDATED,
        this.onUnseenItemsUpdated,
      );
      this._habbiconButtonController = null;
    }
  }
  registerHabbiconAssetsListener() {
    if (!this._habbiconAssetsListenerRegistered) {
      HabbiconAssetManager.addEventListener(HabbiconAssetManager.ASSETS_LOADED, this.onHabbiconAssetsLoaded);
      this._habbiconAssetsListenerRegistered = true;
    }
  }
  unregisterHabbiconAssetsListener() {
    if (this._habbiconAssetsListenerRegistered) {
      HabbiconAssetManager.removeEventListener(HabbiconAssetManager.ASSETS_LOADED, this.onHabbiconAssetsLoaded);
      this._habbiconAssetsListenerRegistered = false;
    }
  }
  onHabbiconButtonDataUpdated = __name((event) => {
    this.updateHabbiconButtonSetIcon();
  }, "onHabbiconButtonDataUpdated");
  onHabbiconAssetsLoaded = __name((event) => {
    this.updateHabbiconButtonSetIcon();
  }, "onHabbiconAssetsLoaded");
  updateHabbiconButtonSetIcon() {
    if (this._chatExtraSetIcon == null || !this.habbiconsEnabled()) {
      this.clearHabbiconButtonSetIcon();
      return;
    }
    let collectionId = this.resolveHabbiconButtonSetIconCollectionId();
    if (collectionId <= 0) {
      this.clearHabbiconButtonSetIcon();
      return;
    }
    if (this._habbiconButtonSetIconCollectionId === collectionId && this._habbiconButtonSetIconBitmap != null) {
      this._chatExtraSetIcon.visible = true;
      return;
    }
    let outlinedCollectionIconBitmap = HabbiconAssetManager.getOutlinedCollectionIconBitmap(collectionId);
    if (outlinedCollectionIconBitmap == null) {
      this.clearHabbiconButtonSetIcon();
      return;
    }
    this.setHabbiconButtonSetIconBitmap(collectionId, outlinedCollectionIconBitmap);
  }
  setHabbiconButtonSetIconBitmap(habbiconButtonSetIconCollectionId, bitmapData) {
    let iconBitmap = new BitmapData(bitmapData.width, bitmapData.height, true, 0);
    iconBitmap.copyPixels(bitmapData, bitmapData.rect, new FlashPoint(), null, null, true);
    this.clearHabbiconButtonSetIcon();
    this._habbiconButtonSetIconCollectionId = habbiconButtonSetIconCollectionId;
    this._habbiconButtonSetIconBitmap = iconBitmap;
    this._chatExtraSetIcon.bitmap = iconBitmap;
    this._chatExtraSetIcon.visible = true;
    this._chatExtraSetIcon.invalidate();
  }
  clearHabbiconButtonSetIcon() {
    let habbiconButtonSetIconBitmap = this._habbiconButtonSetIconBitmap;
    this._habbiconButtonSetIconCollectionId = 0;
    this._habbiconButtonSetIconBitmap = null;
    if (this._chatExtraSetIcon != null) {
      this._chatExtraSetIcon.bitmap = null;
      this._chatExtraSetIcon.visible = false;
      this._chatExtraSetIcon.invalidate();
    }
    habbiconButtonSetIconBitmap?.dispose();
  }
  resolveHabbiconButtonSetIconCollectionId() {
    let habbiconController = this.habbiconController;
    if (habbiconController == null || !habbiconController.hasLoadedShopData) return 0;
    let recentHabbiconIds = habbiconController.recentHabbiconIds;
    if (recentHabbiconIds != null && recentHabbiconIds.length > 0) {
      let collectionId = this.resolveCollectionIdForHabbicon(habbiconController, recentHabbiconIds[0] | 0);
      if (collectionId > 0) return collectionId;
    }
    return this.resolveDefaultHabbiconButtonCollectionId(habbiconController);
  }
  resolveCollectionIdForHabbicon(habbiconController, habbiconId) {
    if (habbiconId <= 0) return 0;
    let shopItem = habbiconController.tryGetShopItem(habbiconId);
    if (shopItem != null && shopItem.collectionId > 0) return shopItem.collectionId;
    for (let collection of habbiconController.shopCollections ?? [])
      if (collection != null && collection.rewardHabbiconId === habbiconId) return collection.collectionId;
    return 0;
  }
  resolveDefaultHabbiconButtonCollectionId(habbiconController) {
    return habbiconController.shopCollections?.[0]?.collectionId ?? 0;
  }
  updateHabbiconUnseenCounter() {
    if (this._chatExtraButton == null || !this.habbiconsEnabled() || this._habbiconSelector?.visible) {
      if (this._habbiconUnseenCounter != null) {
        this._habbiconUnseenCounter.visible = false;
      }
      return;
    }
    let unseenHabbiconCount = this.habbiconController?.unseenHabbiconCount ?? 0;
    if (this._habbiconUnseenCounter == null) {
      let chatExtraButton = this._chatExtraButton;
      if (
        typeof chatExtraButton.addChild != "function" ||
        ((this._habbiconUnseenCounter = this.widget.windowManager.createUnseenItemCounter()),
        this._habbiconUnseenCounter == null)
      )
        return;
      chatExtraButton.addChild(this._habbiconUnseenCounter);
      this._habbiconUnseenCounter.x = chatExtraButton.width - this._habbiconUnseenCounter.width - 2;
      this._habbiconUnseenCounter.y = 2;
    }
    let valueElement = this._habbiconUnseenCounter.findChildByName(CounterElementEnum.VALUE_ELEMENT_NAME);
    if (valueElement != null) {
      valueElement.caption = String(unseenHabbiconCount);
    }
    this._habbiconUnseenCounter.visible = unseenHabbiconCount > 0;
  }
  get habbiconController() {
    return this._widget?.roomUi?.habbiconController ?? null;
  }
  static isWindowInTree(node, root) {
    for (; node != null;) {
      if (node === root) return true;
      node = node.parent;
    }
    return false;
  }
  onInputHoverRegionMouseEvent(windowMouseEvent) {
    if (windowMouseEvent.type === WindowMouseEvent.OVER) {
      if (this._helpbutton != null) {
        this._helpbutton.visible = true;
      }
      this.stopHelpButtonHideTimer();
    } else {
      if (windowMouseEvent.type === WindowMouseEvent.OUT && !this._mouseOverHelpButton) {
        this.startHelpButtonHideTimer();
      }
    }
  }
  startHelpButtonHideTimer() {
    this.stopHelpButtonHideTimer();
    this._helpButtonHideTimer = new Timer(400, 1);
    this._helpButtonHideTimer.addEventListener(TimerEvent.TIMER, this.onHelpButtonHideTimer);
    this._helpButtonHideTimer.start();
  }
  handleHelpButtonHideTimer(event) {
    if (!this._mouseOverHelpButton && this._helpbutton != null) {
      this._helpbutton.visible = false;
    }
    this.stopHelpButtonHideTimer();
  }
  stopHelpButtonHideTimer() {
    if (this._helpButtonHideTimer != null) {
      this._helpButtonHideTimer.stop();
      this._helpButtonHideTimer.removeEventListener(TimerEvent.TIMER, this.onHelpButtonHideTimer);
      this._helpButtonHideTimer = null;
    }
  }
};
