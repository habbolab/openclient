var ButtonController = class ButtonController extends InteractiveController {
  static {
    __name(this, "ButtonController");
  }
  static TEXT_FIELD_NAME = "_BTN_TEXT";
  static CAPTION_BLEND_CHANGE = 0.5;
  get caption() {
    return super.caption;
  }
  set caption(caption) {
    super.caption = caption;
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
  set blend(blend) {
    super.blend = blend;
    let childByName = this.getChildByName(ButtonController.TEXT_FIELD_NAME);
    let stateFlag = this.getStateFlag(WindowState.WINDOW_STATE_DISABLED);
    if (childByName !== null) {
      childByName.blend = stateFlag ? blend / 2 : blend;
    }
  }
  constructWindow(
    name,
    type,
    style,
    param,
    context,
    rectangle,
    parent,
    procedure,
    properties = null,
    tags = null,
    id = 0,
    dynamicStyle = "",
  ) {
    super.constructWindow(
      name,
      type,
      style,
      param | WindowParam.WINDOW_PARAM_EXPAND_TO_ACCOMMODATE_CHILDREN,
      context,
      rectangle,
      parent,
      procedure,
      properties,
      tags,
      id,
      dynamicStyle,
    );
  }
  get properties() {
    let properties = super.properties;
    let textWindow = this.textWindow;
    if (textWindow !== null && textWindow.textStyle != null) {
      properties.push(this.createProperty(PropertyKeys.TEXT_STYLE, textWindow.textStyle.name));
    }
    return properties;
  }
  set properties(properties) {
    for (let property of properties)
      if (property.key === PropertyKeys.TEXT_STYLE) {
        let style = TextStyleManager.getStyle(property.value);
        if (style != null) {
          this.textStyle = style;
        }
      }
    super.properties = properties;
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
      let mouseEventType = WindowEvent.UNKNOWN;
      switch (windowEvent.type) {
        case WindowTouchEvent.WINDOW_EVENT_TOUCH_BEGIN:
          mouseEventType = WindowMouseEvent.DOWN;
          break;
        case WindowTouchEvent.WINDOW_EVENT_TOUCH_END:
          mouseEventType = WindowMouseEvent.UP;
          break;
        case WindowTouchEvent.WINDOW_EVENT_TOUCH_TAP:
          mouseEventType = WindowMouseEvent.CLICK;
          break;
      }
      let touchEvent = windowEvent;
      let mouseEvent = WindowMouseEvent.allocate(
        mouseEventType,
        touchEvent.window,
        touchEvent.related,
        touchEvent.localX,
        touchEvent.localY,
        touchEvent.stageX,
        touchEvent.stageY,
        touchEvent.altKey,
        touchEvent.ctrlKey,
        touchEvent.shiftKey,
        true,
        0,
      );
      let result = super.update(windowController, mouseEvent);
      mouseEvent.recycle();
      return result;
    }
    return super.update(windowController, windowEvent);
  }
  get textWindow() {
    return this.getChildByName(ButtonController.TEXT_FIELD_NAME);
  }
};
