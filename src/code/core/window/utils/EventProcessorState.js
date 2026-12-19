var EventProcessorState = class {
  static {
    __name(this, "EventProcessorState");
  }
  renderer;
  desktop;
  hoverWindow;
  lastClickTarget;
  lastMouseDownTarget;
  clickAwayTarget;
  eventTrackers;
  constructor(e, t, r, a, s, o, d) {
    this.renderer = e;
    this.desktop = t;
    this.hoverWindow = r;
    this.lastClickTarget = a;
    this.lastMouseDownTarget = s;
    this.clickAwayTarget = o;
    this.eventTrackers = d;
  }
};
