var KEY_WIDTH = 34;
var KEY_HEIGHT = 30;
var KEY_GAP = 4;
var SECTION_GAP = 5;
var MAX_KEYS_PER_ROW = 6;
var CLUSTER_GAP = 16;
var WINDOW_RIGHT_MARGIN = 100;
var REPEAT_INITIAL_DELAY = 500;
var REPEAT_INTERVAL = 100;
var WiredUIKeyboardView = class {
  constructor(roomEvents, submitViewInput) {
    this._roomEvents = roomEvents;
    this._submitViewInput = submitViewInput;
  }
  static {
    __name(this, "WiredUIKeyboardView");
  }
  _window;
  _keyTemplate;
  _keys = new Map();
  _heldKeys = [];
  _data;
  _displayStage = null;
  _chatInput = null;
  _isChatOpenPending = false;
  _keyboardLayout = KeyboardLayoutEnum.QWERTY;
  _repeatIntervalId = null;
  _disposed = false;
  initialize() {
    if (this._window) return;
    this._window = this._roomEvents.getXmlWindow("wired_ui_keyboard");
    this._window.visible = false;
    let keyboardBackground = this._window.findChildByName("keyboard_background");
    keyboardBackground.etching = [0, 0, 0];
    this._window.addChildAt(keyboardBackground, 0);
    this._window.procedure = (event, target) => {
      if (event instanceof WindowEvent && event.type === WindowMouseEvent.DOWN && this._displayStage) {
        this.activateKeyboardFocus();
      } else {
        if (
          event instanceof WindowEvent &&
          event.type === WindowMouseEvent.CLICK &&
          target === this.transparencyButton
        ) {
          this._window.blend = this._window.blend === 1 ? 0.3 : 1;
        }
      }
    };
    let close = this._window.findChildByTag("close");
    close.visible = false;
    this._window.addChild(this.transparencyButton);
    this.transparencyButton.rectangle = close.rectangle;
    let headerIcon = this._window.findChildByName("header_icon");
    headerIcon.assetUri = "dialog_icons_keyboard";
    headerIcon.width = 38;
    headerIcon.x -= 4;
    this._keyTemplate = this._window.content.removeChild(this._window.findChildByName("key_template"));
    this.keyboardFocusWindow.addEventListener(WindowEvent.WINDOW_EVENT_UNFOCUSED, this.onKeyboardUnfocused);
    this._roomEvents.sessionDataManager.events?.addEventListener?.(
      SessionDataPreferencesEvent.UPDATED,
      this.onKeyboardLayoutUpdated,
    );
  }
  show(data) {
    this.initialize();
    this.resetKeys();
    this._data = data;
    this._keyboardLayout = this._roomEvents.sessionDataManager.keyboardLayout;
    this._window.caption = data.title || "${wired.ui.default.title.3}";
    for (let key of this._keys.values()) key.window.visible = false;
    let hasArrowKeys = this.hasArrowKeys;
    for (let keyCode of WiredUIKeyboardLayout.ROWS.flat()) {
      let isArrow =
        WiredUIKeyboardLayout.ARROW_KEY_CODES.includes(keyCode) ||
        (data.bindWasdToArrows && WiredUIKeyboardLayout.WASD_KEY_CODES.includes(keyCode));
      if (!this.hasKey(keyCode) && !(hasArrowKeys && isArrow)) continue;
      let key = this._keys.get(keyCode);
      if (!key) {
        key = new WiredUIKeyboardKey(this._keyTemplate, keyCode, this.press, this.release);
        this._window.content.addChild(key.window);
        this._keys.set(keyCode, key);
      }
      key.window.visible = true;
      key.enabled = this.hasKey(keyCode);
    }
    this.updateKeyCaptions();
    this.layout();
    this._window.center();
    this._window.x = Math.max(0, this._window.parent.width - this._window.width - WINDOW_RIGHT_MARGIN);
    this._window.visible = true;
    if (!this._displayStage) {
      this._displayStage = this._window.desktop.getDisplayObject().stage;
      this._displayStage?.addEventListener(FlashKeyboardEvent.KEY_DOWN, this.onKeyDown, true);
      this._displayStage?.addEventListener(FlashKeyboardEvent.KEY_UP, this.onKeyUp, true);
      this._displayStage?.addEventListener(FlashFocusEvent.KEY_FOCUS_CHANGE, this.onKeyFocusChange, true);
      this._displayStage?.addEventListener(FlashMouseEvent.MOUSE_UP, this.onMouseReleased);
      this._displayStage?.addEventListener(FlashEvent.MOUSE_LEAVE, this.onMouseReleased);
      this._displayStage?.addEventListener("deactivate", this.resetKeys);
    }
    this.activateKeyboardFocus();
  }
  layout() {
    let hasSpace = this.hasKey(32);
    let hasEnter = this.hasKey(13);
    let hasArrowKeys = this.hasArrowKeys;
    let showWasd = this._data.bindWasdToArrows && hasArrowKeys;
    let clusterWidth = 3 * KEY_WIDTH + 2 * KEY_GAP;
    let totalClusterWidth = showWasd ? 2 * clusterWidth + CLUSTER_GAP : clusterWidth;
    let letters = [];
    let digits = [];
    for (let keyCode of WiredUIKeyboardLayout.ROWS.flat())
      if (!(!this.hasKey(keyCode) || (showWasd && WiredUIKeyboardLayout.WASD_KEY_CODES.includes(keyCode)))) {
        if (keyCode >= 48 && keyCode <= 57) {
          digits.push(keyCode);
        } else {
          if (keyCode >= 65 && keyCode <= 90) {
            letters.push(keyCode);
          }
        }
      }
    let columns = Math.min(MAX_KEYS_PER_ROW, Math.max(digits.length, letters.length));
    let contentWidth = Math.max(200, totalClusterWidth + 20, columns * (KEY_WIDTH + KEY_GAP) - KEY_GAP + 20);
    this._window.width += contentWidth - this._window.content.width;
    let y = this.layoutKeyRows(digits, contentWidth, 10);
    if (digits.length && letters.length) {
      y += SECTION_GAP;
    }
    y = this.layoutKeyRows(letters, contentWidth, y);
    if (hasArrowKeys) {
      if (digits.length || letters.length) {
        y += SECTION_GAP;
      }
      let clusterX = Math.floor((contentWidth - totalClusterWidth) / 2);
      if (showWasd) {
        this.layoutKeyCluster(WiredUIKeyboardLayout.WASD_KEY_CODES, clusterX, y);
        clusterX += clusterWidth + CLUSTER_GAP;
      }
      this.layoutKeyCluster(WiredUIKeyboardLayout.ARROW_KEY_CODES, clusterX, y);
      y += 2 * (KEY_HEIGHT + KEY_GAP);
    }
    if (hasSpace || hasEnter) {
      if (digits.length || letters.length || hasArrowKeys) {
        y += SECTION_GAP;
      }
      let enterWidth = hasEnter ? KEY_WIDTH * WiredUIKeyboardLayout.units(13) : 0;
      let gap = hasSpace && hasEnter ? KEY_GAP : 0;
      let spaceWidth = hasSpace ? Math.min(160, contentWidth - 20 - enterWidth - gap) : 0;
      let startX = Math.floor((contentWidth - spaceWidth - gap - enterWidth) / 2);
      if (hasSpace) {
        this.positionKey(32, startX, y, spaceWidth);
      }
      if (hasEnter) {
        this.positionKey(13, startX + spaceWidth + gap, y, enterWidth);
      }
      y += KEY_HEIGHT + KEY_GAP;
    }
    this._window.height += y + 6 - this._window.content.height;
  }
  layoutKeyRows(codes, width, y) {
    let step = KEY_WIDTH + KEY_GAP;
    let perRow = Math.max(1, Math.min(MAX_KEYS_PER_ROW, Math.floor((width - 20 + KEY_GAP) / step)));
    for (let i = 0; i < codes.length; i += perRow) {
      let count = Math.min(perRow, codes.length - i);
      let startX = Math.floor((width - count * step + KEY_GAP) / 2);
      for (let j = 0; j < count; j++) this.positionKey(codes[i + j], startX + j * step, y, KEY_WIDTH);
      y += KEY_HEIGHT + KEY_GAP;
    }
    return y;
  }
  layoutKeyCluster(codes, x, y) {
    codes.forEach((code, index) =>
      this.positionKey(
        code,
        x + (index === 0 ? 1 : index - 1) * (KEY_WIDTH + KEY_GAP),
        y + (index === 0 ? 0 : KEY_HEIGHT + KEY_GAP),
        KEY_WIDTH,
      ),
    );
  }
  positionKey(code, x, y, width) {
    let key = this._keys.get(code);
    key.setKeyWidth(width);
    key.window.x = x;
    key.window.y = y;
  }
  hasKey(code) {
    return WiredUIKeyboardLayout.inputKey(code) !== null && this._data.keys.includes(this.resolveBoundKeyCode(code));
  }
  resolveBoundKeyCode(code) {
    return this._data.bindWasdToArrows ? WiredUIKeyboardLayout.toArrowKeyCode(code) : code;
  }
  get hasArrowKeys() {
    return WiredUIKeyboardLayout.ARROW_KEY_CODES.some((code) => this.hasKey(code));
  }
  findKeyByKeyCode(keyCode) {
    if (keyCode >= 96 && keyCode <= 105) {
      keyCode -= 48;
    }
    for (let key of this._keys.values()) if (this.resolveLayoutKeyCode(key.code) === keyCode) return key;
  }
  resolveLayoutKeyCode(code) {
    return this._data.bindWasdToArrows ? WiredUIKeyboardLayout.mapKeyForLayout(code, this._keyboardLayout) : code;
  }
  onKeyboardLayoutUpdated = __name(() => {
    let keyboardLayout = this._roomEvents.sessionDataManager.keyboardLayout;
    if (keyboardLayout !== this._keyboardLayout) {
      this.resetKeys();
      this._keyboardLayout = keyboardLayout;
      this.updateKeyCaptions();
    }
  }, "onKeyboardLayoutUpdated");
  updateKeyCaptions() {
    for (let key of this._keys.values())
      if (!WiredUIKeyboardLayout.ARROW_KEY_CODES.includes(key.code)) {
        key.window.caption = WiredUIKeyboardLayout.label(this.resolveLayoutKeyCode(key.code));
      }
  }
  get keyboardFocusWindow() {
    return this._window.findChildByName("keyboard_focus");
  }
  get transparencyButton() {
    return this._window.findChildByName("transparency_button");
  }
  get hasKeyboardFocus() {
    return this._window?.visible && this.keyboardFocusWindow.focused;
  }
  get windowFocusManager() {
    return this._window.context.getWindowServices().getFocusManagerService();
  }
  activateKeyboardFocus() {
    this.detachChatInput();
    this._window.activate();
    this.keyboardFocusWindow.focus();
    this.windowFocusManager.removeFocusWindow(this.keyboardFocusWindow);
    this.windowFocusManager.registerFocusWindow(this.keyboardFocusWindow);
  }
  focusChatInput() {
    let mainWindow = this._roomEvents.roomDesktop?.getWidget(RoomWidgetEnum.CHAT_INPUT_WIDGET)?.mainWindow;
    if (!mainWindow?.visible) return;
    let chatInput = mainWindow.findChildByName("chat_input");
    if (!(!chatInput?.visible || chatInput.getStateFlag(WindowState.WINDOW_STATE_DISABLED))) {
      this.resetKeys();
      this._chatInput = chatInput;
      chatInput.addEventListener(WindowKeyboardEvent.WINDOW_EVENT_KEY_UP, this.onChatInputKeyUp);
      chatInput.addEventListener(WindowEvent.WINDOW_EVENT_UNFOCUSED, this.detachChatInput);
      chatInput.addEventListener(WindowMouseEvent.DOWN, this.detachChatInput);
      chatInput.focus();
    }
  }
  onChatInputKeyUp = __name((event) => {
    if (event instanceof WindowKeyboardEvent && event.keyCode === 13 && this._chatInput?.focused) {
      this.activateKeyboardFocus();
    }
  }, "onChatInputKeyUp");
  detachChatInput = __name(() => {
    if (this._chatInput) {
      this._chatInput.removeEventListener(WindowKeyboardEvent.WINDOW_EVENT_KEY_UP, this.onChatInputKeyUp);
      this._chatInput.removeEventListener(WindowEvent.WINDOW_EVENT_UNFOCUSED, this.detachChatInput);
      this._chatInput.removeEventListener(WindowMouseEvent.DOWN, this.detachChatInput);
      this._chatInput = null;
    }
    this._isChatOpenPending = false;
  }, "detachChatInput");
  onKeyboardUnfocused = __name(() => {
    if (!this.hasKeyboardFocus) {
      this._isChatOpenPending = false;
      this.resetKeys();
    }
  }, "onKeyboardUnfocused");
  onKeyDown = __name((event) => {
    if (event instanceof FlashKeyboardEvent) {
      if (!this.hasKeyboardFocus) {
        this.resetKeys();
        return;
      }
      event.preventDefault();
      event.stopImmediatePropagation();
      if (event.keyCode === WiredUIKeyboardLayout.CHAT_KEY_CODE) {
        this.resetKeys();
        this._isChatOpenPending = true;
      } else {
        let key = this.findKeyByKeyCode(event.keyCode);
        if (key?.window.visible) {
          this.press(key, true);
        }
      }
    }
  }, "onKeyDown");
  onKeyUp = __name((event) => {
    if (!(event instanceof FlashKeyboardEvent)) return;
    if (event.keyCode === WiredUIKeyboardLayout.CHAT_KEY_CODE) {
      let openChat = this._isChatOpenPending && this.hasKeyboardFocus;
      this._isChatOpenPending = false;
      if (openChat) {
        event.preventDefault();
        event.stopImmediatePropagation();
        this.focusChatInput();
        return;
      }
    }
    let key = this.findKeyByKeyCode(event.keyCode);
    if (key) {
      this.release(key, true);
    }
    if (this.hasKeyboardFocus) {
      event.preventDefault();
      event.stopImmediatePropagation();
    }
  }, "onKeyUp");
  onKeyFocusChange = __name((event) => {
    if (this.hasKeyboardFocus && event instanceof FlashEvent) {
      event.preventDefault();
    }
  }, "onKeyFocusChange");
  press = __name((key, fromKeyboard) => {
    if (!(!this._window.visible || !key.window.visible || !this.hasKey(key.code))) {
      if (!fromKeyboard) {
        this.activateKeyboardFocus();
      }
      if (key.press(fromKeyboard)) {
        this._heldKeys.push(key);
        this.updateKeyPressedState(key);
        key.nextRepeatTime = performance.now() + REPEAT_INITIAL_DELAY;
        this._submitViewInput(WiredUIKeyboardLayout.inputKey(this.resolveBoundKeyCode(key.code)), "");
        if (this._data.repeatTriggerWhenPressed && this._repeatIntervalId === null) {
          this._repeatIntervalId = setInterval(this.onRepeat, 10);
        }
      }
    }
  }, "press");
  release = __name((key, fromKeyboard) => {
    let held = key.held;
    key.release(fromKeyboard);
    !(!held || key.held) &&
      (this._heldKeys.splice(this._heldKeys.indexOf(key), 1),
      this.updateKeyPressedState(key),
      this._heldKeys.length || this.stopRepeat());
  }, "release");
  updateKeyPressedState(key) {
    let code = this.resolveBoundKeyCode(key.code);
    let isHeld = this._heldKeys.some((heldKey) => this.resolveBoundKeyCode(heldKey.code) === code);
    for (let key of this._keys.values())
      if (this.resolveBoundKeyCode(key.code) === code) {
        key.setPressed(isHeld);
      }
  }
  onRepeat = __name(() => {
    if (!this.hasKeyboardFocus || !this._data.repeatTriggerWhenPressed) {
      this.resetKeys();
      return;
    }
    let key = this._heldKeys.at(-1);
    if (!key) return;
    let now = performance.now();
    if (now >= key.nextRepeatTime) {
      key.nextRepeatTime = now + REPEAT_INTERVAL;
      this._submitViewInput(WiredUIKeyboardLayout.inputKey(this.resolveBoundKeyCode(key.code)), "");
    }
  }, "onRepeat");
  stopRepeat() {
    if (this._repeatIntervalId !== null) {
      clearInterval(this._repeatIntervalId);
    }
    this._repeatIntervalId = null;
  }
  onMouseReleased = __name(() => {
    for (let i = this._heldKeys.length - 1; i >= 0; i--) this.release(this._heldKeys[i], false);
  }, "onMouseReleased");
  resetKeys = __name(() => {
    this.stopRepeat();
    this._heldKeys.length = 0;
    for (let key of this._keys.values()) key.reset();
  }, "resetKeys");
  tryLockInput() {
    return false;
  }
  tryBeginRequest(requestId, input) {
    return !!this._window?.visible;
  }
  onInputResult(requestId, input, accepted, value) {}
  get window() {
    return this._window;
  }
  get data() {
    return this._data;
  }
  get disposed() {
    return this._disposed;
  }
  hide() {
    this.resetKeys();
    this.detachChatInput();
    if (this._window) {
      this.windowFocusManager.removeFocusWindow(this.keyboardFocusWindow);
      this.keyboardFocusWindow.unfocus();
    }
    if (this._displayStage) {
      this._displayStage.removeEventListener(FlashKeyboardEvent.KEY_DOWN, this.onKeyDown, true);
      this._displayStage.removeEventListener(FlashKeyboardEvent.KEY_UP, this.onKeyUp, true);
      this._displayStage.removeEventListener(FlashFocusEvent.KEY_FOCUS_CHANGE, this.onKeyFocusChange, true);
      this._displayStage.removeEventListener(FlashMouseEvent.MOUSE_UP, this.onMouseReleased);
      this._displayStage.removeEventListener(FlashEvent.MOUSE_LEAVE, this.onMouseReleased);
      this._displayStage.removeEventListener("deactivate", this.resetKeys);
      this._displayStage = null;
    }
    if (this._window) {
      this._window.visible = false;
    }
  }
  dispose() {
    if (!this._disposed) {
      this.hide();
      for (let key of this._keys.values()) key.dispose();
      this._keys.clear();
      if (this._window) {
        this.keyboardFocusWindow.removeEventListener(WindowEvent.WINDOW_EVENT_UNFOCUSED, this.onKeyboardUnfocused);
        this._roomEvents.sessionDataManager.events?.removeEventListener?.(
          SessionDataPreferencesEvent.UPDATED,
          this.onKeyboardLayoutUpdated,
        );
        this._window.procedure = null;
        this._window.dispose();
        this._keyTemplate.dispose();
      }
      this._disposed = true;
    }
  }
};
