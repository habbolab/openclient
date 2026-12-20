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
    let childByName = this._window.findChildByName("keyboard_background");
    childByName.etching = [0, 0, 0];
    this._window.addChildAt(childByName, 0);
    this._window.procedure = (a, s) => {
      if (a instanceof WindowEvent && a.type === WindowMouseEvent.DOWN && this._displayStage) {
        this._r5dcfdcc5e0f215();
      } else {
        if (a instanceof WindowEvent && a.type === WindowMouseEvent.CLICK && s === this._r5e641fd6fa5663) {
          this._window.blend = this._window.blend === 1 ? 0.3 : 1;
        }
      }
    };
    let childByTag = this._window.findChildByTag("close");
    childByTag.visible = false;
    this._window.addChild(this._r5e641fd6fa5663);
    this._r5e641fd6fa5663.rectangle = childByTag.rectangle;
    let childByName2 = this._window.findChildByName("header_icon");
    childByName2.assetUri = "dialog_icons_keyboard";
    childByName2.width = 38;
    childByName2.x -= 4;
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
    for (let r of this._keys.values()) r.window.visible = false;
    let r5f4d003b001309 = this._r5f4d003b001309;
    for (let r of WiredUIKeyboardLayout.ROWS.flat()) {
      let a =
        WiredUIKeyboardLayout._rff3a15b3ae1621.includes(r) ||
        (data.bindWasdToArrows && WiredUIKeyboardLayout._rc3db095599e7a1.includes(r));
      if (!this.hasKey(r) && !(r5f4d003b001309 && a)) continue;
      let s = this._keys.get(r);
      if (!s) {
        s = new WiredUIKeyboardKey(this._re2f2f32f5192da, r, this.press, this.release);
        this._window.content.addChild(s.window);
        this._keys.set(r, s);
      }
      s.window.visible = true;
      s.enabled = this.hasKey(r);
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
    let e = this.hasKey(32);
    let t = this.hasKey(13);
    let r5f4d003b001309 = this._r5f4d003b001309;
    let a = this._data.bindWasdToArrows && r5f4d003b001309;
    let s = 3 * __wM + 2 * __s0;
    let o = a ? 2 * s + __Nht : s;
    let d = [];
    let c = [];
    for (let _ of WiredUIKeyboardLayout.ROWS.flat())
      if (!(!this.hasKey(_) || (a && WiredUIKeyboardLayout._rc3db095599e7a1.includes(_)))) {
        if (_ >= 48 && _ <= 57) {
          c.push(_);
        } else {
          if (_ >= 65 && _ <= 90) {
            d.push(_);
          }
        }
      }
    let f = Math.min(__Dht, Math.max(c.length, d.length));
    let l = Math.max(200, o + 20, f * (__wM + __s0) - __s0 + 20);
    this._window.width += l - this._window.content.width;
    let b = this._r9220538472ca52(c, l, 10);
    if (c.length && d.length) {
      b += __eKe;
    }
    b = this._r9220538472ca52(d, l, b);
    if (r5f4d003b001309) {
      if (c.length || d.length) {
        b += __eKe;
      }
      let _ = Math.floor((l - o) / 2);
      if (a) {
        this._ra098d5f028d86a(WiredUIKeyboardLayout._rc3db095599e7a1, _, b);
        _ += s + __Nht;
      }
      this._ra098d5f028d86a(WiredUIKeyboardLayout._rff3a15b3ae1621, _, b);
      b += 2 * (__sDe + __s0);
    }
    if (e || t) {
      if (c.length || d.length || r5f4d003b001309) {
        b += __eKe;
      }
      let _ = t ? __wM * WiredUIKeyboardLayout.units(13) : 0;
      let u = e && t ? __s0 : 0;
      let p = e ? Math.min(160, l - 20 - _ - u) : 0;
      let m = Math.floor((l - p - u - _) / 2);
      if (e) {
        this._r5ee778bf3c9645(32, m, b, p);
      }
      if (t) {
        this._r5ee778bf3c9645(13, m + p + u, b, _);
      }
      b += __sDe + __s0;
    }
    this._window.height += b + 6 - this._window.content.height;
  }
  _r9220538472ca52(e, t, r) {
    let a = __wM + __s0;
    let s = Math.max(1, Math.min(__Dht, Math.floor((t - 20 + __s0) / a)));
    for (let i = 0; i < e.length; i += s) {
      let d = Math.min(s, e.length - i);
      let c = Math.floor((t - d * a + __s0) / 2);
      for (let j = 0; j < d; j++) this._r5ee778bf3c9645(e[i + j], c + j * a, r, __wM);
      r += __sDe + __s0;
    }
    return r;
  }
  _ra098d5f028d86a(e, t, r) {
    e.forEach((a, s) =>
      this._r5ee778bf3c9645(a, t + (s === 0 ? 1 : s - 1) * (__wM + __s0), r + (s === 0 ? 0 : __sDe + __s0), __wM),
    );
  }
  _r5ee778bf3c9645(e, t, r, a) {
    let s = this._keys.get(e);
    s._r474facda3b8955(a);
    s.window.x = t;
    s.window.y = r;
  }
  hasKey(e) {
    return WiredUIKeyboardLayout._rae37d8d4b335ac(e) !== null && this._data.keys.includes(this._rd57b847e202cb5(e));
  }
  _rd57b847e202cb5(e) {
    return this._data.bindWasdToArrows ? WiredUIKeyboardLayout._re51c43460001af(e) : e;
  }
  get _r5f4d003b001309() {
    return WiredUIKeyboardLayout._rff3a15b3ae1621.some((e) => this.hasKey(e));
  }
  _ra6c4e4a5db8e67(e) {
    if (e >= 96 && e <= 105) {
      e -= 48;
    }
    for (let t of this._keys.values()) if (this._rff4b48d53c6700(t.code) === e) return t;
  }
  _rff4b48d53c6700(e) {
    return this._data.bindWasdToArrows ? WiredUIKeyboardLayout._r58c2b118c0f1c3(e, this._r45bfdf35620222) : e;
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
    for (let e of this._keys.values())
      if (!WiredUIKeyboardLayout._rff3a15b3ae1621.includes(e.code)) {
        e.window.caption = WiredUIKeyboardLayout.label(this._rff4b48d53c6700(e.code));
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
    let childByName = mainWindow.findChildByName("chat_input");
    if (!(!childByName?.visible || childByName.getStateFlag(WindowState.WINDOW_STATE_DISABLED))) {
      this._r0374f22650bc8d();
      this._chatInput = childByName;
      childByName.addEventListener(WindowKeyboardEvent.WINDOW_EVENT_KEY_UP, this._rb78ec62328e06e);
      childByName.addEventListener(WindowEvent.WINDOW_EVENT_UNFOCUSED, this._rae12514ded87f0);
      childByName.addEventListener(WindowMouseEvent.DOWN, this._rae12514ded87f0);
      childByName.focus();
    }
  }
  _rb78ec62328e06e = __name((e) => {
    if (e instanceof WindowKeyboardEvent && e.keyCode === 13 && this._chatInput?.focused) {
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
  onKeyDown = __name((e) => {
    if (e instanceof FlashKeyboardEvent) {
      if (!this._rae96c6b8626407) {
        this._r0374f22650bc8d();
        return;
      }
      e.preventDefault();
      e.stopImmediatePropagation();
      if (e.keyCode === WiredUIKeyboardLayout._reb7d29ce41f437) {
        this._r0374f22650bc8d();
        this._re70b2ee3fbb325 = true;
      } else {
        let t = this._ra6c4e4a5db8e67(e.keyCode);
        if (t?.window.visible) {
          this.press(t, true);
        }
      }
    }
  }, "onKeyDown");
  onKeyUp = __name((e) => {
    if (!(e instanceof FlashKeyboardEvent)) return;
    if (e.keyCode === WiredUIKeyboardLayout._reb7d29ce41f437) {
      let r = this._re70b2ee3fbb325 && this._rae96c6b8626407;
      this._re70b2ee3fbb325 = false;
      if (r) {
        e.preventDefault();
        e.stopImmediatePropagation();
        this._r1a52cd4b4c544a();
        return;
      }
    }
    let t = this._ra6c4e4a5db8e67(e.keyCode);
    if (t) {
      this.release(t, true);
    }
    if (this._rae96c6b8626407) {
      e.preventDefault();
      e.stopImmediatePropagation();
    }
  }, "onKeyUp");
  _rf9914824f12639 = __name((e) => {
    if (this._rae96c6b8626407 && e instanceof FlashEvent) {
      e.preventDefault();
    }
  }, "_rf9914824f12639");
  press = __name((e, t) => {
    if (!(!this._window.visible || !e.window.visible || !this.hasKey(e.code))) {
      if (!t) {
        this._r5dcfdcc5e0f215();
      }
      if (e.press(t)) {
        this._r2d9a48cff143b7.push(e);
        this._r6009bcbe949fb0(e);
        e._r670d2cefc3ac8f = performance.now() + __vGr;
        this._rf7c1d7a0791d24(WiredUIKeyboardLayout._rae37d8d4b335ac(this._rd57b847e202cb5(e.code)), "");
        if (this._data.repeatTriggerWhenPressed && this._r1d56d79e9a2278 === null) {
          this._r1d56d79e9a2278 = setInterval(this.onRepeat, 10);
        }
      }
    }
  }, "press");
  release = __name((e, t) => {
    let held = e.held;
    e.release(t);
    !(!held || e.held) &&
      (this._r2d9a48cff143b7.splice(this._r2d9a48cff143b7.indexOf(e), 1),
      this._r6009bcbe949fb0(e),
      this._r2d9a48cff143b7.length || this._r7cc7c96d7b02be());
  }, "release");
  _r6009bcbe949fb0(e) {
    let t = this._rd57b847e202cb5(e.code);
    let r = this._r2d9a48cff143b7.some((a) => this._rd57b847e202cb5(a.code) === t);
    for (let a of this._keys.values())
      if (this._rd57b847e202cb5(a.code) === t) {
        a.setPressed(r);
      }
  }
  onRepeat = __name(() => {
    if (!this._rae96c6b8626407 || !this._data.repeatTriggerWhenPressed) {
      this._r0374f22650bc8d();
      return;
    }
    let e = this._r2d9a48cff143b7.at(-1);
    if (!e) return;
    let t = performance.now();
    if (t >= e._r670d2cefc3ac8f) {
      e._r670d2cefc3ac8f = t + __wGr;
      this._rf7c1d7a0791d24(WiredUIKeyboardLayout._rae37d8d4b335ac(this._rd57b847e202cb5(e.code)), "");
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
    for (let e of this._keys.values()) e.reset();
  }, "_r0374f22650bc8d");
  _r3e23d925cd6b52() {
    return false;
  }
  _r2f6d5f4740ea8a(e, t) {
    return !!this._window?.visible;
  }
  _r1cc67b248d60eb(e, t, r, a) {}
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
      for (let e of this._keys.values()) e.dispose();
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
