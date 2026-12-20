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
    let childByName = this.getChildByName(ButtonController.TEXT_FIELD_NAME);
    if (childByName !== null) {
      childByName.caption = this.caption;
    }
  }
  get textStyle() {
    let textWindow = this.textWindow;
    return textWindow !== null ? textWindow.textStyle : null;
  }
  set textStyle(textStyle) {
    if (textStyle == null) return;
    let textWindow = this.textWindow;
    if (textWindow !== null) {
      textWindow.textStyle = textStyle;
    }
  }
  get blend() {
    return super.blend;
  }
  set blend(e) {
    super.blend = e;
    let childByName = this.getChildByName(ButtonController.TEXT_FIELD_NAME);
    let stateFlag = this.getStateFlag(WindowState.WINDOW_STATE_DISABLED);
    if (childByName !== null) {
      childByName.blend = stateFlag ? e / 2 : e;
    }
  }
  constructWindow(e, t, r, a, s, o, d, c, f = null, l = null, b = 0, _ = "") {
    super.constructWindow(e, t, r, a | WindowParam.WINDOW_PARAM_EXPAND_TO_ACCOMMODATE_CHILDREN, s, o, d, c, f, l, b, _);
  }
  get properties() {
    let properties = super.properties;
    let textWindow = this.textWindow;
    if (textWindow !== null && textWindow.textStyle != null) {
      properties.push(this.createProperty(PropertyKeys.TEXT_STYLE, textWindow.textStyle.name));
    }
    return properties;
  }
  set properties(e) {
    for (let t of e)
      if (t.key === PropertyKeys.TEXT_STYLE) {
        let style = TextStyleManager.getStyle(t.value);
        if (style != null) {
          this.textStyle = style;
        }
      }
    super.properties = e;
  }
  update(windowController, windowEvent) {
    switch (windowEvent.type) {
      case WindowEvent.WINDOW_EVENT_CHILD_RESIZED:
        this.width = 0;
        break;
      case WindowEvent.WINDOW_EVENT_ENABLED:
        try {
          let childByName = this.getChildByName(ButtonController.TEXT_FIELD_NAME);
          if (childByName !== null) {
            childByName.blend += ButtonController.CAPTION_BLEND_CHANGE;
          }
        } catch {}
        break;
      case WindowEvent.WINDOW_EVENT_DISABLED:
        try {
          let childByName = this.getChildByName(ButtonController.TEXT_FIELD_NAME);
          if (childByName !== null) {
            childByName.blend -= ButtonController.CAPTION_BLEND_CHANGE;
          }
        } catch {}
        break;
    }
    if (windowEvent instanceof WindowTouchEvent) {
      let r = WindowEvent.UNKNOWN;
      switch (windowEvent.type) {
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
      let a = windowEvent;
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
      let o = super.update(windowController, s);
      s.recycle();
      return o;
    }
    return super.update(windowController, windowEvent);
  }
  get textWindow() {
    return this.getChildByName(ButtonController.TEXT_FIELD_NAME);
  }
};
