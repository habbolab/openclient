var __wM = 34;
var __sDe = 30;
var __s0 = 4;
var __eKe = 5;
var __Dht = 6;
var __Nht = 16;
var __gGr = 100;
var __vGr = 500;
var __wGr = 100;
var WiredUIKeyboardView = class {
  constructor(roomEvents, rf7c1d7a0791d24) {
    this._roomEvents = roomEvents;
    this._rf7c1d7a0791d24 = rf7c1d7a0791d24;
  }
  static {
    __name(this, "WiredUIKeyboardView");
  }
  _window;
  _re2f2f32f5192da;
  _keys = new Map();
  _r2d9a48cff143b7 = [];
  _data;
  _displayStage = null;
  _chatInput = null;
  _re70b2ee3fbb325 = false;
  _r45bfdf35620222 = KeyboardLayoutEnum._r5a155f96fb0fdc;
  _r1d56d79e9a2278 = null;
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
        this._r5dcfdcc5e0f215();
      } else {
        if (event instanceof WindowEvent && event.type === WindowMouseEvent.CLICK && target === this._r5e641fd6fa5663) {
          this._window.blend = this._window.blend === 1 ? 0.3 : 1;
        }
      }
    };
    let close = this._window.findChildByTag("close");
    close.visible = false;
    this._window.addChild(this._r5e641fd6fa5663);
    this._r5e641fd6fa5663.rectangle = close.rectangle;
    let headerIcon = this._window.findChildByName("header_icon");
    headerIcon.assetUri = "dialog_icons_keyboard";
    headerIcon.width = 38;
    headerIcon.x -= 4;
    this._re2f2f32f5192da = this._window.content.removeChild(this._window.findChildByName("key_template"));
    this._r13fe84ed1e3c4a.addEventListener(WindowEvent.WINDOW_EVENT_UNFOCUSED, this._r037c7cb16833bf);
    this._roomEvents.sessionDataManager.events?.addEventListener?.(
      SessionDataPreferencesEvent.UPDATED,
      this._r3c1878e9f7cae7,
    );
  }
  show(data) {
    this.initialize();
    this._r0374f22650bc8d();
    this._data = data;
    this._r45bfdf35620222 = this._roomEvents.sessionDataManager.keyboardLayout;
    this._window.caption = data.title || "${wired.ui.default.title.3}";
    for (let key of this._keys.values()) key.window.visible = false;
    let r5f4d003b001309 = this._r5f4d003b001309;
    for (let keyCode of WiredUIKeyboardLayout.ROWS.flat()) {
      let isArrow =
        WiredUIKeyboardLayout._rff3a15b3ae1621.includes(keyCode) ||
        (data.bindWasdToArrows && WiredUIKeyboardLayout._rc3db095599e7a1.includes(keyCode));
      if (!this.hasKey(keyCode) && !(r5f4d003b001309 && isArrow)) continue;
      let key = this._keys.get(keyCode);
      if (!key) {
        key = new WiredUIKeyboardKey(this._re2f2f32f5192da, keyCode, this.press, this.release);
        this._window.content.addChild(key.window);
        this._keys.set(keyCode, key);
      }
      key.window.visible = true;
      key.enabled = this.hasKey(keyCode);
    }
    this._rb2240f16f1d924();
    this.layout();
    this._window.center();
    this._window.x = Math.max(0, this._window.parent.width - this._window.width - __gGr);
    this._window.visible = true;
    if (!this._displayStage) {
      this._displayStage = this._window.desktop.getDisplayObject().stage;
      this._displayStage?.addEventListener(FlashKeyboardEvent.KEY_DOWN, this.onKeyDown, true);
      this._displayStage?.addEventListener(FlashKeyboardEvent.KEY_UP, this.onKeyUp, true);
      this._displayStage?.addEventListener(FlashFocusEvent.KEY_FOCUS_CHANGE, this._rf9914824f12639, true);
      this._displayStage?.addEventListener(FlashMouseEvent.MOUSE_UP, this._r26d144ec03dc2b);
      this._displayStage?.addEventListener(FlashEvent.MOUSE_LEAVE, this._r26d144ec03dc2b);
      this._displayStage?.addEventListener("deactivate", this._r0374f22650bc8d);
    }
    this._r5dcfdcc5e0f215();
  }
  layout() {
    let hasSpace = this.hasKey(32);
    let hasEnter = this.hasKey(13);
    let r5f4d003b001309 = this._r5f4d003b001309;
    let showWasd = this._data.bindWasdToArrows && r5f4d003b001309;
    let clusterWidth = 3 * __wM + 2 * __s0;
    let totalClusterWidth = showWasd ? 2 * clusterWidth + __Nht : clusterWidth;
    let letters = [];
    let digits = [];
    for (let keyCode of WiredUIKeyboardLayout.ROWS.flat())
      if (!(!this.hasKey(keyCode) || (showWasd && WiredUIKeyboardLayout._rc3db095599e7a1.includes(keyCode)))) {
        if (keyCode >= 48 && keyCode <= 57) {
          digits.push(keyCode);
        } else {
          if (keyCode >= 65 && keyCode <= 90) {
            letters.push(keyCode);
          }
        }
      }
    let columns = Math.min(__Dht, Math.max(digits.length, letters.length));
    let contentWidth = Math.max(200, totalClusterWidth + 20, columns * (__wM + __s0) - __s0 + 20);
    this._window.width += contentWidth - this._window.content.width;
    let y = this._r9220538472ca52(digits, contentWidth, 10);
    if (digits.length && letters.length) {
      y += __eKe;
    }
    y = this._r9220538472ca52(letters, contentWidth, y);
    if (r5f4d003b001309) {
      if (digits.length || letters.length) {
        y += __eKe;
      }
      let clusterX = Math.floor((contentWidth - totalClusterWidth) / 2);
      if (showWasd) {
        this._ra098d5f028d86a(WiredUIKeyboardLayout._rc3db095599e7a1, clusterX, y);
        clusterX += clusterWidth + __Nht;
      }
      this._ra098d5f028d86a(WiredUIKeyboardLayout._rff3a15b3ae1621, clusterX, y);
      y += 2 * (__sDe + __s0);
    }
    if (hasSpace || hasEnter) {
      if (digits.length || letters.length || r5f4d003b001309) {
        y += __eKe;
      }
      let enterWidth = hasEnter ? __wM * WiredUIKeyboardLayout.units(13) : 0;
      let gap = hasSpace && hasEnter ? __s0 : 0;
      let spaceWidth = hasSpace ? Math.min(160, contentWidth - 20 - enterWidth - gap) : 0;
      let startX = Math.floor((contentWidth - spaceWidth - gap - enterWidth) / 2);
      if (hasSpace) {
        this._r5ee778bf3c9645(32, startX, y, spaceWidth);
      }
      if (hasEnter) {
        this._r5ee778bf3c9645(13, startX + spaceWidth + gap, y, enterWidth);
      }
      y += __sDe + __s0;
    }
    this._window.height += y + 6 - this._window.content.height;
  }
  _r9220538472ca52(codes, width, y) {
    let step = __wM + __s0;
    let perRow = Math.max(1, Math.min(__Dht, Math.floor((width - 20 + __s0) / step)));
    for (let i = 0; i < codes.length; i += perRow) {
      let count = Math.min(perRow, codes.length - i);
      let startX = Math.floor((width - count * step + __s0) / 2);
      for (let j = 0; j < count; j++) this._r5ee778bf3c9645(codes[i + j], startX + j * step, y, __wM);
      y += __sDe + __s0;
    }
    return y;
  }
  _ra098d5f028d86a(codes, x, y) {
    codes.forEach((code, index) =>
      this._r5ee778bf3c9645(
        code,
        x + (index === 0 ? 1 : index - 1) * (__wM + __s0),
        y + (index === 0 ? 0 : __sDe + __s0),
        __wM,
      ),
    );
  }
  _r5ee778bf3c9645(code, x, y, width) {
    let key = this._keys.get(code);
    key._r474facda3b8955(width);
    key.window.x = x;
    key.window.y = y;
  }
  hasKey(code) {
    return (
      WiredUIKeyboardLayout._rae37d8d4b335ac(code) !== null && this._data.keys.includes(this._rd57b847e202cb5(code))
    );
  }
  _rd57b847e202cb5(code) {
    return this._data.bindWasdToArrows ? WiredUIKeyboardLayout._re51c43460001af(code) : code;
  }
  get _r5f4d003b001309() {
    return WiredUIKeyboardLayout._rff3a15b3ae1621.some((code) => this.hasKey(code));
  }
  _ra6c4e4a5db8e67(keyCode) {
    if (keyCode >= 96 && keyCode <= 105) {
      keyCode -= 48;
    }
    for (let key of this._keys.values()) if (this._rff4b48d53c6700(key.code) === keyCode) return key;
  }
  _rff4b48d53c6700(code) {
    return this._data.bindWasdToArrows ? WiredUIKeyboardLayout._r58c2b118c0f1c3(code, this._r45bfdf35620222) : code;
  }
  _r3c1878e9f7cae7 = __name(() => {
    let keyboardLayout = this._roomEvents.sessionDataManager.keyboardLayout;
    if (keyboardLayout !== this._r45bfdf35620222) {
      this._r0374f22650bc8d();
      this._r45bfdf35620222 = keyboardLayout;
      this._rb2240f16f1d924();
    }
  }, "_r3c1878e9f7cae7");
  _rb2240f16f1d924() {
    for (let key of this._keys.values())
      if (!WiredUIKeyboardLayout._rff3a15b3ae1621.includes(key.code)) {
        key.window.caption = WiredUIKeyboardLayout.label(this._rff4b48d53c6700(key.code));
      }
  }
  get _r13fe84ed1e3c4a() {
    return this._window.findChildByName("keyboard_focus");
  }
  get _r5e641fd6fa5663() {
    return this._window.findChildByName("transparency_button");
  }
  get _rae96c6b8626407() {
    return this._window?.visible && this._r13fe84ed1e3c4a.focused;
  }
  get _r87c4285e54ae0d() {
    return this._window.context.getWindowServices().getFocusManagerService();
  }
  _r5dcfdcc5e0f215() {
    this._rae12514ded87f0();
    this._window.activate();
    this._r13fe84ed1e3c4a.focus();
    this._r87c4285e54ae0d.removeFocusWindow(this._r13fe84ed1e3c4a);
    this._r87c4285e54ae0d.registerFocusWindow(this._r13fe84ed1e3c4a);
  }
  _r1a52cd4b4c544a() {
    let mainWindow = this._roomEvents.roomDesktop?.getWidget(RoomWidgetEnum.CHAT_INPUT_WIDGET)?.mainWindow;
    if (!mainWindow?.visible) return;
    let chatInput = mainWindow.findChildByName("chat_input");
    if (!(!chatInput?.visible || chatInput.getStateFlag(WindowState.WINDOW_STATE_DISABLED))) {
      this._r0374f22650bc8d();
      this._chatInput = chatInput;
      chatInput.addEventListener(WindowKeyboardEvent.WINDOW_EVENT_KEY_UP, this._rb78ec62328e06e);
      chatInput.addEventListener(WindowEvent.WINDOW_EVENT_UNFOCUSED, this._rae12514ded87f0);
      chatInput.addEventListener(WindowMouseEvent.DOWN, this._rae12514ded87f0);
      chatInput.focus();
    }
  }
  _rb78ec62328e06e = __name((event) => {
    if (event instanceof WindowKeyboardEvent && event.keyCode === 13 && this._chatInput?.focused) {
      this._r5dcfdcc5e0f215();
    }
  }, "_rb78ec62328e06e");
  _rae12514ded87f0 = __name(() => {
    if (this._chatInput) {
      this._chatInput.removeEventListener(WindowKeyboardEvent.WINDOW_EVENT_KEY_UP, this._rb78ec62328e06e);
      this._chatInput.removeEventListener(WindowEvent.WINDOW_EVENT_UNFOCUSED, this._rae12514ded87f0);
      this._chatInput.removeEventListener(WindowMouseEvent.DOWN, this._rae12514ded87f0);
      this._chatInput = null;
    }
    this._re70b2ee3fbb325 = false;
  }, "_rae12514ded87f0");
  _r037c7cb16833bf = __name(() => {
    if (!this._rae96c6b8626407) {
      this._re70b2ee3fbb325 = false;
      this._r0374f22650bc8d();
    }
  }, "_r037c7cb16833bf");
  onKeyDown = __name((event) => {
    if (event instanceof FlashKeyboardEvent) {
      if (!this._rae96c6b8626407) {
        this._r0374f22650bc8d();
        return;
      }
      event.preventDefault();
      event.stopImmediatePropagation();
      if (event.keyCode === WiredUIKeyboardLayout._reb7d29ce41f437) {
        this._r0374f22650bc8d();
        this._re70b2ee3fbb325 = true;
      } else {
        let key = this._ra6c4e4a5db8e67(event.keyCode);
        if (key?.window.visible) {
          this.press(key, true);
        }
      }
    }
  }, "onKeyDown");
  onKeyUp = __name((event) => {
    if (!(event instanceof FlashKeyboardEvent)) return;
    if (event.keyCode === WiredUIKeyboardLayout._reb7d29ce41f437) {
      let openChat = this._re70b2ee3fbb325 && this._rae96c6b8626407;
      this._re70b2ee3fbb325 = false;
      if (openChat) {
        event.preventDefault();
        event.stopImmediatePropagation();
        this._r1a52cd4b4c544a();
        return;
      }
    }
    let key = this._ra6c4e4a5db8e67(event.keyCode);
    if (key) {
      this.release(key, true);
    }
    if (this._rae96c6b8626407) {
      event.preventDefault();
      event.stopImmediatePropagation();
    }
  }, "onKeyUp");
  _rf9914824f12639 = __name((event) => {
    if (this._rae96c6b8626407 && event instanceof FlashEvent) {
      event.preventDefault();
    }
  }, "_rf9914824f12639");
  press = __name((key, fromKeyboard) => {
    if (!(!this._window.visible || !key.window.visible || !this.hasKey(key.code))) {
      if (!fromKeyboard) {
        this._r5dcfdcc5e0f215();
      }
      if (key.press(fromKeyboard)) {
        this._r2d9a48cff143b7.push(key);
        this._r6009bcbe949fb0(key);
        key._r670d2cefc3ac8f = performance.now() + __vGr;
        this._rf7c1d7a0791d24(WiredUIKeyboardLayout._rae37d8d4b335ac(this._rd57b847e202cb5(key.code)), "");
        if (this._data.repeatTriggerWhenPressed && this._r1d56d79e9a2278 === null) {
          this._r1d56d79e9a2278 = setInterval(this.onRepeat, 10);
        }
      }
    }
  }, "press");
  release = __name((key, fromKeyboard) => {
    let held = key.held;
    key.release(fromKeyboard);
    !(!held || key.held) &&
      (this._r2d9a48cff143b7.splice(this._r2d9a48cff143b7.indexOf(key), 1),
      this._r6009bcbe949fb0(key),
      this._r2d9a48cff143b7.length || this._r7cc7c96d7b02be());
  }, "release");
  _r6009bcbe949fb0(key) {
    let code = this._rd57b847e202cb5(key.code);
    let isHeld = this._r2d9a48cff143b7.some((heldKey) => this._rd57b847e202cb5(heldKey.code) === code);
    for (let key of this._keys.values())
      if (this._rd57b847e202cb5(key.code) === code) {
        key.setPressed(isHeld);
      }
  }
  onRepeat = __name(() => {
    if (!this._rae96c6b8626407 || !this._data.repeatTriggerWhenPressed) {
      this._r0374f22650bc8d();
      return;
    }
    let key = this._r2d9a48cff143b7.at(-1);
    if (!key) return;
    let now = performance.now();
    if (now >= key._r670d2cefc3ac8f) {
      key._r670d2cefc3ac8f = now + __wGr;
      this._rf7c1d7a0791d24(WiredUIKeyboardLayout._rae37d8d4b335ac(this._rd57b847e202cb5(key.code)), "");
    }
  }, "onRepeat");
  _r7cc7c96d7b02be() {
    if (this._r1d56d79e9a2278 !== null) {
      clearInterval(this._r1d56d79e9a2278);
    }
    this._r1d56d79e9a2278 = null;
  }
  _r26d144ec03dc2b = __name(() => {
    for (let i = this._r2d9a48cff143b7.length - 1; i >= 0; i--) this.release(this._r2d9a48cff143b7[i], false);
  }, "_r26d144ec03dc2b");
  _r0374f22650bc8d = __name(() => {
    this._r7cc7c96d7b02be();
    this._r2d9a48cff143b7.length = 0;
    for (let key of this._keys.values()) key.reset();
  }, "_r0374f22650bc8d");
  _r3e23d925cd6b52() {
    return false;
  }
  _r2f6d5f4740ea8a(requestId, input) {
    return !!this._window?.visible;
  }
  _r1cc67b248d60eb(requestId, input, accepted, value) {}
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
    this._r0374f22650bc8d();
    this._rae12514ded87f0();
    if (this._window) {
      this._r87c4285e54ae0d.removeFocusWindow(this._r13fe84ed1e3c4a);
      this._r13fe84ed1e3c4a.unfocus();
    }
    if (this._displayStage) {
      this._displayStage.removeEventListener(FlashKeyboardEvent.KEY_DOWN, this.onKeyDown, true);
      this._displayStage.removeEventListener(FlashKeyboardEvent.KEY_UP, this.onKeyUp, true);
      this._displayStage.removeEventListener(FlashFocusEvent.KEY_FOCUS_CHANGE, this._rf9914824f12639, true);
      this._displayStage.removeEventListener(FlashMouseEvent.MOUSE_UP, this._r26d144ec03dc2b);
      this._displayStage.removeEventListener(FlashEvent.MOUSE_LEAVE, this._r26d144ec03dc2b);
      this._displayStage.removeEventListener("deactivate", this._r0374f22650bc8d);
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
        this._r13fe84ed1e3c4a.removeEventListener(WindowEvent.WINDOW_EVENT_UNFOCUSED, this._r037c7cb16833bf);
        this._roomEvents.sessionDataManager.events?.removeEventListener?.(
          SessionDataPreferencesEvent.UPDATED,
          this._r3c1878e9f7cae7,
        );
        this._window.procedure = null;
        this._window.dispose();
        this._re2f2f32f5192da.dispose();
      }
      this._disposed = true;
    }
  }
};
