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
    init(e) {
      this.removeTickerListener();
      this.events = e;
      this.interactionFrequency = 10;
      this._deltaTime = 0;
      this._didMove = false;
      this._tickerAdded = false;
      this._pauseUpdate = true;
    }
    get pauseUpdate() {
      return this._pauseUpdate;
    }
    set pauseUpdate(e) {
      this._pauseUpdate = e;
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
      let e = this.events._rootPointerEvent;
      if (!(this.events.supportsTouchEvents && e.pointerType === "touch")) {
        globalThis.document.dispatchEvent(
          this.events.supportsPointerEvents
            ? new PointerEvent("pointermove", {
                clientX: e.clientX,
                clientY: e.clientY,
                pointerType: e.pointerType,
                pointerId: e.pointerId,
              })
            : new MouseEvent("mousemove", { clientX: e.clientX, clientY: e.clientY }),
        );
      }
    }
    _tickerUpdate(e) {
      this._deltaTime += e.deltaTime;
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
