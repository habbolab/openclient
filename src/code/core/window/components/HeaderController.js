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
  set caption(e) {
    super.caption = e;
    try {
      let title = this.title;
      if (title !== null) {
        title.text = e;
      }
    } catch {}
  }
  get color() {
    return super.color;
  }
  set color(e) {
    super.color = e;
    let t = [];
    this.groupChildrenWithTag(WindowController.TAG_COLORIZE, t, -1);
    for (let r of t) r.color = e;
  }
  constructWindow(e, t, r, a, s, o, d, c = null, f = null, l = null, b = 0, _ = "") {
    a |= WindowParam.WINDOW_PARAM_INPUT_EVENT_PROCESSOR;
    super.constructWindow(e, t, r, a, s, o, d, c, f, l, b, _);
  }
};
