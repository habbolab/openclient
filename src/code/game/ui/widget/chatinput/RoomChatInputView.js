var RoomChatInputView = class RoomChatInputView {
  constructor(e) {
    this._widget = e;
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
      let t = this.widget.handler.container?.config;
      if (t?.getProperty("nux.chat.reminder.shown") !== "1") {
        let r = t?.getInteger?.("nux.noob.chat.reminder.delay", 240) ?? 240;
        this._nuxIdleTimer = new Timer(r * 1e3, 1);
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
  onTypingTimerCompleteBound = __name((e) => {
    this.onTypingTimerComplete(e);
  }, "onTypingTimerCompleteBound");
  onIdleTimerCompleteBound = __name((e) => {
    this.onIdleTimerComplete(e);
  }, "onIdleTimerCompleteBound");
  onNuxIdleTimerComplete = __name((e) => {
    this.handleNuxIdleTimerComplete(e);
  }, "onNuxIdleTimerComplete");
  onChatReminderTimerBound = __name((e) => {
    this.onChatReminderTimer(e);
  }, "onChatReminderTimerBound");
  onRemoveDimmerBound = __name((e) => {
    this.onRemoveDimmer(e);
  }, "onRemoveDimmerBound");
  updatePositionBound = __name(() => {
    this.updatePosition();
  }, "updatePositionBound");
  windowMouseEventProcessorBound = __name((e = null, t = null) => {
    this.windowMouseEventProcessor(e, t);
  }, "windowMouseEventProcessorBound");
  windowKeyEventProcessorBound = __name((e = null, t = null) => {
    this.windowKeyEventProcessor(e, t);
  }, "windowKeyEventProcessorBound");
  keyUpHandlerBound = __name((e) => {
    this.keyUpHandler(e);
  }, "keyUpHandlerBound");
  onInputChangedBound = __name((e) => {
    this.onInputChanged(e);
  }, "onInputChangedBound");
  onInputHoverRegionMouseEventBound = __name((e) => {
    this.onInputHoverRegionMouseEvent(e);
  }, "onInputHoverRegionMouseEventBound");
  onHelpButtonMouseEventBound = __name((e) => {
    this.onHelpButtonMouseEvent(e);
  }, "onHelpButtonMouseEventBound");
  onHelpButtonHideTimer = __name((e) => {
    this.handleHelpButtonHideTimer(e);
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
      let e = this.windowMouseEventProcessorBound;
      let t = this.windowKeyEventProcessorBound;
      let r = this.keyUpHandlerBound;
      let a = this.onInputChangedBound;
      let s = this.onInputHoverRegionMouseEventBound;
      this._inputField.removeEventListener(WindowMouseEvent.DOWN, e);
      this._inputField.removeEventListener(WindowEvent.WINDOW_EVENT_FOCUSED, e);
      this._inputField.removeEventListener(WindowKeyboardEvent.WINDOW_EVENT_KEY_DOWN, t);
      this._inputField.removeEventListener(WindowKeyboardEvent.WINDOW_EVENT_KEY_UP, r);
      this._inputField.removeEventListener(WindowEvent.WINDOW_EVENT_CHANGE, a);
      this._inputField.removeEventListener(WindowMouseEvent.OVER, s);
      this._inputField.removeEventListener(WindowMouseEvent.OUT, s);
      this._inputField = null;
    }
    this._inputBorder = null;
    this._blockText = null;
    if (this._helpbutton != null) {
      let e = this.onHelpButtonMouseEventBound;
      this._helpbutton.removeEventListener(WindowMouseEvent.CLICK, e);
      this._helpbutton.removeEventListener(WindowMouseEvent.OVER, e);
      this._helpbutton.removeEventListener(WindowMouseEvent.OUT, e);
      this._helpbutton = null;
    }
    if (this._helpbuttonShowHoverRegion != null) {
      let e = this.onInputHoverRegionMouseEventBound;
      this._helpbuttonShowHoverRegion.removeEventListener(WindowMouseEvent.OVER, e);
      this._helpbuttonShowHoverRegion.removeEventListener(WindowMouseEvent.OUT, e);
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
    let e = this._isGameSession ? "chatinput_game_window" : "chatinput_window_new";
    let t = this.widget.assets?.getAssetByName(e)?.content;
    if (t == null) return;
    let r = this.widget.windowManager?.buildFromXML(t, this._isGameSession ? 2 : 1);
    this._window = WindowTypeGuards.isWindowContainer(r) ? r : null;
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
        let a = this.onInputHoverRegionMouseEventBound;
        this._helpbuttonShowHoverRegion.addEventListener(WindowMouseEvent.OVER, a);
        this._helpbuttonShowHoverRegion.addEventListener(WindowMouseEvent.OUT, a);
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
        let a = this.onHelpButtonMouseEventBound;
        this._helpbutton.addEventListener(WindowMouseEvent.CLICK, a);
        this._helpbutton.addEventListener(WindowMouseEvent.OVER, a);
        this._helpbutton.addEventListener(WindowMouseEvent.OUT, a);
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
      let t = this.sessionDataManager;
      let r = this.widget.handler.container?.freeFlowChat;
      if (t == null || r == null || r.chatStyleLibrary == null) return;
      let a = [];
      let s = this.widget.roomUi?.getProperty("disabled.custom.chat.styles", "").split(",") ?? [];
      let o = t.hasSecurity?.(SecurityLevelEnum.EMPLOYEE) === true;
      for (let d of r.chatStyleLibrary.getStyleIds()) {
        let c = r.chatStyleLibrary.getStyle(d);
        if (!(c == null || c.isSystemStyle)) {
          if (this.isNftChatStyle(d)) {
            if (t.hasNftChatStyle?.(d) === true) {
              a.push(d);
            }
            continue;
          }
          if (this.isStaticStyle(d) && !c.purchasable) {
            if (c.isStaffOverrideable && o) {
              a.push(d);
              continue;
            }
            if (c.isAmbassadorOnly && (o || t.isAmbassador === true)) {
              a.push(d);
              continue;
            }
            if (s.includes(d.toString())) continue;
            if (c.isHcOnly && t.hasClub === true) {
              a.push(d);
              continue;
            }
            if (!c.isHcOnly && !c.isAmbassadorOnly) {
              a.push(d);
              continue;
            }
          }
          if (t.hasPurchasableChatStyle?.(d) === true) {
            a.push(d);
          }
        }
      }
      this.createChatStyleSelectorMenuItems(a);
      return;
    }
    let e = this._bubblecont?.findChildByName("chat_input_container");
    if (WindowTypeGuards.isItemListWindow(e)) {
      e.removeListItemAt(0);
    }
  }
  isNftChatStyle(e) {
    return e >= 1e3 && e <= 9999;
  }
  isStaticStyle(e) {
    return e < 1e3;
  }
  customChatStylesEnabled() {
    return this.widget.roomUi?.getBoolean("custom.chat.styles.enabled") === true;
  }
  createAndAttachDimmerWindow() {
    if (this._isGameSession || !RoomEnterEffect.isRunning() || this._bubblecont == null) return;
    let e = this.widget.windowManager?.createWindow(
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
    if (e != null) {
      e.color = 0;
      e.blend = 0.3;
      this._bubblecont.addChild(e);
      this._bubblecont.invalidate();
      if (this._removeDimmerTimer == null) {
        this._removeDimmerTimer = new Timer(RoomEnterEffect.totalRunningTime, 1);
        this._removeDimmerTimer.addEventListener(TimerEvent.TIMER_COMPLETE, this.onRemoveDimmerBound);
        this._removeDimmerTimer.start();
      }
    }
  }
  onRemoveDimmer(e) {
    this._removeDimmerTimer?.removeEventListener(TimerEvent.TIMER_COMPLETE, this.onRemoveDimmerBound);
    this._removeDimmerTimer = null;
    let t = this._bubblecont?.findChildByName("chat_dimmer");
    if (t != null && this._bubblecont != null) {
      this._bubblecont.removeChild(t);
      this.widget.windowManager?.destroy(t);
    }
  }
  updatePosition(e = null) {
    if (this._window == null || this._bubblecont == null) return;
    this._window.width = this._window.desktop.width;
    this._window.height = this._window.desktop.height;
    if (this._isGameSession) {
      this._bubblecont.width = Math.min(
        RoomChatInputView.GAME_SESSION_MAX_WIDTH,
        Math.max(90, this._window.desktop.width - 2 * RoomChatInputView.GAME_SESSION_MARGIN),
      );
      let f = this._bubblecont.findChildByName("chat_input_container");
      if (f != null) {
        f.width = this._bubblecont.width;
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
    let t = this.widget.getToolBarWidth();
    let r = this.widget.getFriendBarWidth();
    let a = this._window.desktop.width / 2 - this._bubblecont.width / 2;
    let s = 0;
    let o = this._bubblecont.width + RoomChatInputView.MARGIN_H;
    if (
      this._window.desktop.width - t - r > o &&
      a >= t + RoomChatInputView.MARGIN_H + RoomChatInputView.TOOLBAR_EXTRA_H &&
      a + this._bubblecont.width <= this._window.desktop.width - r
    ) {
      s = a;
      this._bubblecont.y = this._window.desktop.height - 104;
    } else {
      s = this.widget.getRoomToolsWidth() + RoomChatInputView.MARGIN_H;
      this._bubblecont.y = this._window.desktop.height - 160;
    }
    this._bubblecont.x = Math.max(a, s);
    this._chatStyleSelector?.alignMenuToSelector();
    this._habbiconSelector?.alignToAnchor();
  }
  _rb1dc90fce93111() {
    if (this._window == null || this._inputField == null) return;
    let e = this.widget.anotherFieldHasFocus;
    this._window.visible = !e;
    this._inputField.editable = !e && !this.widget._r2deb744cd34438;
    if (e) {
      this._inputField.unfocus();
      this.hideTransientSelectors();
      this._rc34413288b56fd();
    }
  }
  _rc34413288b56fd() {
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
  updateBlockText(e) {
    if (this._blockText != null) {
      this._blockText.caption =
        this.widget.localizations?.registerParameter("chat.input.alert.flood", "time", `${e}`) ?? "";
    }
  }
  displaySpecialChatMessage(e, t = "") {
    if (!(this.widget.anotherFieldHasFocus || this._bubblecont == null || this._inputField == null)) {
      this._inputField.enable();
      this._inputField.selectable = true;
      this._inputField.text = "";
      this.setInputFieldFocus();
      this._inputField.text += `${e} `;
      if (t.length > 0) {
        this._inputField.text += `${t} `;
      }
      this._inputField.setSelection(this._inputField.text.length, this._inputField.text.length);
      this._lastInputText = this._inputField.text;
      if (this._lastInputText.startsWith(":")) {
        this._rc34413288b56fd();
      }
    }
  }
  windowMouseEventProcessor(e = null, t = null) {
    this.setInputFieldFocus();
    if (e?.type === WindowMouseEvent.DOWN && this._inputField != null) {
      let r = this._inputField.context?.getWindowServices().getFocusManagerService();
      r?.removeFocusWindow(this._inputField);
      r?.registerFocusWindow(this._inputField);
    }
  }
  windowKeyEventProcessor(e = null, t = null) {
    if (
      (this._isGameSession && this._window?.visible !== true) ||
      this._bubblecont == null ||
      this.widget._r2deb744cd34438 ||
      this.widget.anotherFieldHasFocus ||
      this._rdb7d24d0b36752()
    )
      return;
    this.setInputFieldFocus();
    let r = 0;
    let a = false;
    let s = 0;
    if (e instanceof WindowKeyboardEvent || e instanceof FlashKeyboardEvent) {
      r = e.charCode;
      a = e.shiftKey;
      s = e.keyCode;
    } else return;
    if (r === Keyboard.SPACE) {
      this.checkSpecialKeywordForInput();
    }
    if (r === Keyboard.ENTER || s === Keyboard.ENTER) {
      this.sendChatFromInputField(a);
      this.setButtonPressedState(true);
    }
    if (r === Keyboard.BACKSPACE && this._inputField != null) {
      let o = this._inputField.text.split(" ");
      if (o[0] === this._chatModeIdWhisper && o.length === 3 && o[2] === "") {
        this._inputField.text = "";
        this._lastInputText = "";
      }
    }
  }
  keyUpHandler(e) {
    if (e.keyCode === Keyboard.ENTER) {
      this.setButtonPressedState(false);
    }
  }
  setButtonPressedState(e) {}
  onInputChanged(e) {
    if (this.widget.anotherFieldHasFocus) return;
    let t = e.window;
    if (t == null) return;
    this._idleTimer?.reset();
    if (t.text.length === 0) {
      this._isTyping = false;
      this._roomChatInputViewTypingTimer?.start();
      return;
    }
    if (t.text.length > this._lastInputText.length + 1) {
      if (this.widget.allowPaste) {
        this.widget.setLastPasteTime();
      } else {
        t.text = "";
      }
    }
    this._lastInputText = t.text;
    if (this._nuxIdleTimer != null) {
      this._nuxIdleTimer.reset();
      this._nuxIdleTimer = null;
    }
    if (this._lastInputText.startsWith(":")) {
      this._rc34413288b56fd();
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
  onIdleTimerComplete(e) {
    if (this._isTyping) {
      this._typingStatusSent = false;
    }
    this._isTyping = false;
    this.sendTypingMessage();
  }
  handleNuxIdleTimerComplete(e) {
    this._nuxIdleTimer?.reset();
    this._nuxIdleTimer?.removeEventListener(TimerEvent.TIMER_COMPLETE, this.onNuxIdleTimerComplete);
    this._nuxIdleTimer = null;
    this.highlightChatInput();
  }
  onTypingTimerComplete(e) {
    this._typingStatusSent = this._isTyping;
    this.sendTypingMessage();
  }
  sendTypingMessage() {
    if (!(
      this._isGameSession ||
      this.widget.messageListener == null ||
      this.widget._r2deb744cd34438 ||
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
  onChatReminderTimer(e) {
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
        let e = this._inputField.getTextFormat();
        e.italic = false;
        this._inputField.setTextFormat(e);
        this._showingPlaceholderText = false;
        this._lastInputText = "";
      }
      this._inputField.focus();
    }
  }
  setInputFieldColor(e) {
    if (this._inputField == null) return;
    this._inputField.textColor = e;
    let t = this._inputField.getTextFormat();
    t.color = e;
    this._inputField.setTextFormat(t);
  }
  sendChatFromInputField(e = false) {
    if (
      (this._isGameSession && this._window?.visible !== true) ||
      this.widget._r2deb744cd34438 ||
      this.widget.anotherFieldHasFocus ||
      this._showingPlaceholderText ||
      this._inputField == null ||
      this._inputField.text === ""
    )
      return;
    let t = e && !this._isGameSession ? RoomWidgetChatMessage.CHAT_TYPE_SHOUT : RoomWidgetChatMessage.CHAT_TYPE_SPEAK;
    let r = this._inputField.text;
    let a = r.split(" ");
    let s = "";
    let o = "";
    switch (a[0]) {
      case ":dev":
        break;
      case this._chatModeIdWhisper:
        if (this._isGameSession) break;
        t = RoomWidgetChatMessage.CHAT_TYPE_WHISPER;
        s = a[1] ?? "";
        o = `${this._chatModeIdWhisper} ${s} `;
        a.shift();
        a.shift();
        break;
      case this._chatModeIdShout:
        if (this._isGameSession) break;
        t = RoomWidgetChatMessage.CHAT_TYPE_SHOUT;
        a.shift();
        break;
      case this._chatModeIdSpeak:
        if (this._isGameSession) break;
        t = RoomWidgetChatMessage.CHAT_TYPE_SPEAK;
        a.shift();
        break;
    }
    r = a.join(" ");
    let d = SystemChatStyleEnum.NORMAL;
    if (this.customChatStylesEnabled() && this._chatStyleSelector != null) {
      d = this._chatStyleSelector.selectedStyleId;
    }
    this._roomChatInputViewTypingTimer?.reset();
    this._idleTimer?.reset();
    this.widget.sendChat(r, t, s, d);
    this._isTyping = false;
    if (this._typingStatusSent) {
      this.sendTypingMessage();
    }
    this._typingStatusSent = false;
    this._inputField.text = o;
    this._lastInputText = o;
  }
  _rdb7d24d0b36752() {
    return this._inputField?.focused === true
      ? false
      : this._bubblecont?.context?.getDesktopWindow().getDisplayObject()?.stage?.focus instanceof TextField;
  }
  get sessionDataManager() {
    return this.widget.handler.container?.sessionDataManager ?? null;
  }
  createChatStyleSelectorMenuItems(e) {
    let t = this._bubblecont?.findChildByName("styles");
    if (t == null) return;
    if (this._chatStyleSelector == null) {
      this._chatStyleSelector = new ChatStyleSelector(this, t);
      this._chatStyleSelector.gridColumns = Math.max(
        ChatStyleSelector.MIN_GRID_COLUMNS,
        Math.min(ChatStyleSelector.MAX_GRID_COLUMNS, Math.floor(e.length / 6) + 1),
      );
    } else {
      this._chatStyleSelector.clear();
    }
    let r = this.widget.handler.container?.freeFlowChat?.chatStyleLibrary;
    for (let a = e.length - 1; a >= 0; a--) {
      let s = e[a];
      this._chatStyleSelector.addItem(s, r?.getStyle(s)?.selectorPreview ?? null);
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
    let e = this._window?.findChildByName("chat_input_container");
    if (e == null) return 0;
    let t = new FlashPoint();
    e.getGlobalPosition(t);
    return t.y;
  }
  getChatWindowElements() {
    return [this._bubblecont, this._inputField];
  }
  onHelpButtonMouseEvent(e) {
    if (e.type === WindowMouseEvent.CLICK) {
      this.widget.roomUi?.context?.createLinkEvent(RoomChatInputView.CHAT_HELP_INTERNAL_CLIENT_LINK);
    }
    if (e.type === WindowMouseEvent.OVER) {
      if (this._helpbutton != null) {
        this._helpbutton.visible = true;
      }
      this._mouseOverHelpButton = true;
      this.stopHelpButtonHideTimer();
    } else {
      if (e.type === WindowMouseEvent.OUT) {
        this._mouseOverHelpButton = false;
        this.startHelpButtonHideTimer();
      }
    }
  }
  chatInputWindowProcedure = __name((e, t) => {
    if (e.type === WindowMouseEvent.CLICK) {
      this.hideSelectorsIfClickOutside(t);
    } else {
      if (e.type === WindowMouseEvent.CLICK_AWAY) {
        this.hideSelectorsIfClickOutside(e.related);
      }
    }
  }, "chatInputWindowProcedure");
  hideSelectorsIfClickOutside(e) {
    if (
      this._habbiconSelector?.visible &&
      !RoomChatInputView.isWindowInTree(e, this._chatExtraButton) &&
      !this._habbiconSelector.containsWindow(e)
    ) {
      this._habbiconSelector.hide();
      this.updateHabbiconUnseenCounter();
    }
    if (this._chatStyleSelector?.visible && !this._chatStyleSelector.containsWindow(e)) {
      this._chatStyleSelector.hide();
    }
  }
  onHabbiconButtonMouseEvent = __name((e) => {
    if (this.habbiconsEnabled() && e.type === WindowMouseEvent.CLICK) {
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
  insertHabbiconToken(e) {
    if (!(
      this.widget.anotherFieldHasFocus ||
      !this.habbiconsEnabled() ||
      this._inputField == null ||
      e == null ||
      e.length === 0
    )) {
      this.setInputFieldFocus();
      this._inputField.text += e;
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
    let e = this.habbiconController;
    if (this._habbiconButtonController !== e) {
      this.unregisterHabbiconButtonListeners();
      this._habbiconButtonController = e;
      e?.addEventListener(HabbiconControllerEvent.OWNED_HABBICONS_UPDATED, this.onHabbiconButtonDataUpdated);
      e?.addEventListener(HabbiconControllerEvent.RECENT_HABBICONS_UPDATED, this.onHabbiconButtonDataUpdated);
      e?.addEventListener(HabbiconControllerEvent.UNSEEN_HABBICONS_UPDATED, this.onUnseenItemsUpdated);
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
  onHabbiconButtonDataUpdated = __name((e) => {
    this.updateHabbiconButtonSetIcon();
  }, "onHabbiconButtonDataUpdated");
  onHabbiconAssetsLoaded = __name((e) => {
    this.updateHabbiconButtonSetIcon();
  }, "onHabbiconAssetsLoaded");
  updateHabbiconButtonSetIcon() {
    if (this._chatExtraSetIcon == null || !this.habbiconsEnabled()) {
      this.clearHabbiconButtonSetIcon();
      return;
    }
    let e = this.resolveHabbiconButtonSetIconCollectionId();
    if (e <= 0) {
      this.clearHabbiconButtonSetIcon();
      return;
    }
    if (this._habbiconButtonSetIconCollectionId === e && this._habbiconButtonSetIconBitmap != null) {
      this._chatExtraSetIcon.visible = true;
      return;
    }
    let t = HabbiconAssetManager.getOutlinedCollectionIconBitmap(e);
    if (t == null) {
      this.clearHabbiconButtonSetIcon();
      return;
    }
    this.setHabbiconButtonSetIconBitmap(e, t);
  }
  setHabbiconButtonSetIconBitmap(e, t) {
    let r = new BitmapData(t.width, t.height, true, 0);
    r.copyPixels(t, t.rect, new FlashPoint(), null, null, true);
    this.clearHabbiconButtonSetIcon();
    this._habbiconButtonSetIconCollectionId = e;
    this._habbiconButtonSetIconBitmap = r;
    this._chatExtraSetIcon.bitmap = r;
    this._chatExtraSetIcon.visible = true;
    this._chatExtraSetIcon.invalidate();
  }
  clearHabbiconButtonSetIcon() {
    let e = this._habbiconButtonSetIconBitmap;
    this._habbiconButtonSetIconCollectionId = 0;
    this._habbiconButtonSetIconBitmap = null;
    if (this._chatExtraSetIcon != null) {
      this._chatExtraSetIcon.bitmap = null;
      this._chatExtraSetIcon.visible = false;
      this._chatExtraSetIcon.invalidate();
    }
    e?.dispose();
  }
  resolveHabbiconButtonSetIconCollectionId() {
    let e = this.habbiconController;
    if (e == null || !e.hasLoadedShopData) return 0;
    let t = e.recentHabbiconIds;
    if (t != null && t.length > 0) {
      let r = this.resolveCollectionIdForHabbicon(e, t[0] | 0);
      if (r > 0) return r;
    }
    return this.resolveDefaultHabbiconButtonCollectionId(e);
  }
  resolveCollectionIdForHabbicon(e, t) {
    if (t <= 0) return 0;
    let r = e.tryGetShopItem(t);
    if (r != null && r.collectionId > 0) return r.collectionId;
    for (let a of e.shopCollections ?? []) if (a != null && a.rewardHabbiconId === t) return a.collectionId;
    return 0;
  }
  resolveDefaultHabbiconButtonCollectionId(e) {
    return e.shopCollections?.[0]?.collectionId ?? 0;
  }
  updateHabbiconUnseenCounter() {
    if (this._chatExtraButton == null || !this.habbiconsEnabled() || this._habbiconSelector?.visible) {
      if (this._habbiconUnseenCounter != null) {
        this._habbiconUnseenCounter.visible = false;
      }
      return;
    }
    let e = this.habbiconController?.unseenHabbiconCount ?? 0;
    if (this._habbiconUnseenCounter == null) {
      let r = this._chatExtraButton;
      if (
        typeof r.addChild != "function" ||
        ((this._habbiconUnseenCounter = this.widget.windowManager.createUnseenItemCounter()),
        this._habbiconUnseenCounter == null)
      )
        return;
      r.addChild(this._habbiconUnseenCounter);
      this._habbiconUnseenCounter.x = r.width - this._habbiconUnseenCounter.width - 2;
      this._habbiconUnseenCounter.y = 2;
    }
    let t = this._habbiconUnseenCounter.findChildByName(CounterElementEnum.VALUE_ELEMENT_NAME);
    if (t != null) {
      t.caption = String(e);
    }
    this._habbiconUnseenCounter.visible = e > 0;
  }
  get habbiconController() {
    return this._widget?.roomUi?.habbiconController ?? null;
  }
  static isWindowInTree(e, t) {
    for (; e != null;) {
      if (e === t) return true;
      e = e.parent;
    }
    return false;
  }
  onInputHoverRegionMouseEvent(e) {
    if (e.type === WindowMouseEvent.OVER) {
      if (this._helpbutton != null) {
        this._helpbutton.visible = true;
      }
      this.stopHelpButtonHideTimer();
    } else {
      if (e.type === WindowMouseEvent.OUT && !this._mouseOverHelpButton) {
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
  handleHelpButtonHideTimer(e) {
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
