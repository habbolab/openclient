var EventProcessorState = class {
  static {
    __name(this, "EventProcessorState");
  }
  renderer;
  desktop;
  entityUnderCursor;
  lastClickTarget;
  lastMouseDownTarget;
  clickAwayTarget;
  eventTrackers;
  constructor(e, t, r, a, s, o, d) {
    this.renderer = e;
    this.desktop = t;
    this.entityUnderCursor = r;
    this.lastClickTarget = a;
    this.lastMouseDownTarget = s;
    this.clickAwayTarget = o;
    this.eventTrackers = d;
  }
};
