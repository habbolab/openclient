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
  constructor(renderer, desktop, hoverWindow, lastClickTarget, lastMouseDownTarget, clickAwayTarget, eventTrackers) {
    this.renderer = renderer;
    this.desktop = desktop;
    this.hoverWindow = hoverWindow;
    this.lastClickTarget = lastClickTarget;
    this.lastMouseDownTarget = lastMouseDownTarget;
    this.clickAwayTarget = clickAwayTarget;
    this.eventTrackers = eventTrackers;
  }
};
