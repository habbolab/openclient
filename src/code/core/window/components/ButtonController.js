var ButtonController = class ButtonController extends InteractiveController {
  static {
    __name(this, "ButtonController");
  }
  static TEXT_FIELD_NAME = "_BTN_TEXT";
  static CAPTION_BLEND_CHANGE = 0.5;
  get caption() {
    return super.caption;
  }
  set caption(e) {
    super.caption = e;
    let t = this.getChildByName(ButtonController.TEXT_FIELD_NAME);
    if (t !== null) {
      t.caption = this.caption;
    }
  }
  get textStyle() {
    let e = this.textWindow;
    return e !== null ? e.textStyle : null;
  }
  set textStyle(e) {
    if (e == null) return;
    let t = this.textWindow;
    if (t !== null) {
      t.textStyle = e;
    }
  }
  get blend() {
    return super.blend;
  }
  set blend(e) {
    super.blend = e;
    let t = this.getChildByName(ButtonController.TEXT_FIELD_NAME);
    let r = this.getStateFlag(WindowState.WINDOW_STATE_DISABLED);
    if (t !== null) {
      t.blend = r ? e / 2 : e;
    }
  }
  constructWindow(e, t, r, a, s, o, d, c, f = null, l = null, b = 0, _ = "") {
    super.constructWindow(e, t, r, a | WindowParam.WINDOW_PARAM_EXPAND_TO_ACCOMMODATE_CHILDREN, s, o, d, c, f, l, b, _);
  }
  get properties() {
    let e = super.properties;
    let t = this.textWindow;
    if (t !== null && t.textStyle != null) {
      e.push(this.createProperty(PropertyKeys.TEXT_STYLE, t.textStyle.name));
    }
    return e;
  }
  set properties(e) {
    for (let t of e)
      if (t.key === PropertyKeys.TEXT_STYLE) {
        let r = TextStyleManager.getStyle(t.value);
        if (r != null) {
          this.textStyle = r;
        }
      }
    super.properties = e;
  }
  update(e, t) {
    switch (t.type) {
      case WindowEvent.WINDOW_EVENT_CHILD_RESIZED:
        this.width = 0;
        break;
      case WindowEvent.WINDOW_EVENT_ENABLED:
        try {
          let r = this.getChildByName(ButtonController.TEXT_FIELD_NAME);
          if (r !== null) {
            r.blend += ButtonController.CAPTION_BLEND_CHANGE;
          }
        } catch {}
        break;
      case WindowEvent.WINDOW_EVENT_DISABLED:
        try {
          let r = this.getChildByName(ButtonController.TEXT_FIELD_NAME);
          if (r !== null) {
            r.blend -= ButtonController.CAPTION_BLEND_CHANGE;
          }
        } catch {}
        break;
    }
    if (t instanceof WindowTouchEvent) {
      let r = WindowEvent.UNKNOWN;
      switch (t.type) {
        case WindowTouchEvent.WINDOW_EVENT_TOUCH_BEGIN:
          r = WindowMouseEvent.DOWN;
          break;
        case WindowTouchEvent.WINDOW_EVENT_TOUCH_END:
          r = WindowMouseEvent.UP;
          break;
        case WindowTouchEvent.WINDOW_EVENT_TOUCH_TAP:
          r = WindowMouseEvent.CLICK;
          break;
      }
      let a = t;
      let s = WindowMouseEvent.allocate(
        r,
        a.window,
        a.related,
        a.localX,
        a.localY,
        a.stageX,
        a.stageY,
        a.altKey,
        a.ctrlKey,
        a.shiftKey,
        true,
        0,
      );
      let o = super.update(e, s);
      s.recycle();
      return o;
    }
    return super.update(e, t);
  }
  get textWindow() {
    return this.getChildByName(ButtonController.TEXT_FIELD_NAME);
  }
};
