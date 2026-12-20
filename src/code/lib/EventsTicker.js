var EventsTickerClass;
var EventsTicker;
var initEventsTicker = __esm(() => {
  "use strict";

  initUpdatePriority();
  initTicker();
  EventsTickerClass = class {
    static {
      __name(this, "EventsTickerClass");
    }
    constructor() {
      this.interactionFrequency = 10;
      this._deltaTime = 0;
      this._didMove = false;
      this._tickerAdded = false;
      this._pauseUpdate = true;
    }
    init(events) {
      this.removeTickerListener();
      this.events = events;
      this.interactionFrequency = 10;
      this._deltaTime = 0;
      this._didMove = false;
      this._tickerAdded = false;
      this._pauseUpdate = true;
    }
    get pauseUpdate() {
      return this._pauseUpdate;
    }
    set pauseUpdate(pauseUpdate) {
      this._pauseUpdate = pauseUpdate;
    }
    addTickerListener() {
      if (!(this._tickerAdded || !this.domElement)) {
        TickerExport.system.add(this._tickerUpdate, this, UpdatePriority.INTERACTION);
        this._tickerAdded = true;
      }
    }
    removeTickerListener() {
      if (this._tickerAdded) {
        TickerExport.system.remove(this._tickerUpdate, this);
        this._tickerAdded = false;
      }
    }
    pointerMoved() {
      this._didMove = true;
    }
    _update() {
      if (!this.domElement || this._pauseUpdate) return;
      if (this._didMove) {
        this._didMove = false;
        return;
      }
      let rootPointerEvent = this.events._rootPointerEvent;
      if (!(this.events.supportsTouchEvents && rootPointerEvent.pointerType === "touch")) {
        globalThis.document.dispatchEvent(
          this.events.supportsPointerEvents
            ? new PointerEvent("pointermove", {
                clientX: rootPointerEvent.clientX,
                clientY: rootPointerEvent.clientY,
                pointerType: rootPointerEvent.pointerType,
                pointerId: rootPointerEvent.pointerId,
              })
            : new MouseEvent("mousemove", { clientX: rootPointerEvent.clientX, clientY: rootPointerEvent.clientY }),
        );
      }
    }
    _tickerUpdate(ticker) {
      this._deltaTime += ticker.deltaTime;
      !(this._deltaTime < this.interactionFrequency) && ((this._deltaTime = 0), this._update());
    }
    destroy() {
      this.removeTickerListener();
      this.events = null;
      this.domElement = null;
      this._deltaTime = 0;
      this._didMove = false;
      this._tickerAdded = false;
      this._pauseUpdate = true;
    }
  };
  EventsTicker = new EventsTickerClass();
});
