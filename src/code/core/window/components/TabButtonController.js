var TabButtonController = class TabButtonController extends SelectableController {
  static {
    __name(this, "TabButtonController");
  }
  static CONTENT_TAG = "TAB_BUTTON_CONTENT";
  static LABEL_TAG = "TAB_BUTTON_TITLE";
  static ICON_TAG = "TAB_BUTTON_ICON";
  get caption() {
    return super.caption;
  }
  set caption(caption) {
    super.caption = caption;
    let childByTag = this.findChildByTag(TabButtonController.LABEL_TAG);
    if (childByTag !== null) {
      childByTag.caption = caption;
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
    procedure = null,
    properties = null,
    tags = null,
    id = 0,
    dynamicStyle = "",
  ) {
    param |= WindowParam.WINDOW_PARAM_INPUT_EVENT_PROCESSOR;
    super.constructWindow(
      name,
      type,
      style,
      param,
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
  update(windowController, windowEvent) {
    if (windowEvent.type === WindowEvent.WINDOW_EVENT_CHILD_RESIZED) {
      WindowController.resizeToAccommodateChildren(this);
    }
    return super.update(windowController, windowEvent);
  }
};
