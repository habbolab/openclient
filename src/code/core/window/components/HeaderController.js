var HeaderController = class HeaderController extends ContainerController {
  static {
    __name(this, "HeaderController");
  }
  static TAG_TITLE_ELEMENT = "_TITLE";
  static TAG_CONTROLS_ELEMENT = "_CONTROLS";
  get title() {
    return this.findChildByTag(HeaderController.TAG_TITLE_ELEMENT);
  }
  get controls() {
    return this.findChildByTag(HeaderController.TAG_CONTROLS_ELEMENT);
  }
  get caption() {
    return super.caption;
  }
  set caption(caption) {
    super.caption = caption;
    try {
      let title = this.title;
      if (title !== null) {
        title.text = caption;
      }
    } catch {}
  }
  get color() {
    return super.color;
  }
  set color(color) {
    super.color = color;
    let colorizedChildren = [];
    this.groupChildrenWithTag(WindowController.TAG_COLORIZE, colorizedChildren, -1);
    for (let child of colorizedChildren) child.color = color;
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
};
