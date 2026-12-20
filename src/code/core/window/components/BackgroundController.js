var BackgroundController = class extends WindowController {
  static {
    __name(this, "BackgroundController");
  }
  get iterator() {
    return new ContainerIterator(this);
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
    super.constructWindow(
      name,
      type,
      style,
      param,
      context,
      rectangle,
      parent,
      procedure ?? void 0,
      properties ?? void 0,
      tags ?? void 0,
      id,
      dynamicStyle,
    );
    this.background = true;
    this.color = 4294967295;
  }
};
