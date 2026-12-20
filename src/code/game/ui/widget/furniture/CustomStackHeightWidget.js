var CustomStackHeightWidget = class CustomStackHeightWidget extends RoomWidgetBase {
  static {
    __name(this, "CustomStackHeightWidget");
  }
  static SLIDER_RANGE = 10;
  static MAX_HEIGHT = 80;
  static SLIDER_BUTTON_WIDTH = 20;
  static SLIDER_LIVE_UPDATE_INTERVAL_MS = 30;
  _window = null;
  _furniId = 0;
  _ignoreCheckboxEvents = false;
  _ignoreInputChangeEvents = false;
  _isDraggingSlider = false;
  _hasUnsavedInputChanges = false;
  _sliderChangedDuringDrag = false;
  _pendingLiveSliderSend = false;
  _pendingFinalSliderSend = false;
  _lastSliderSendTime = -CustomStackHeightWidget.SLIDER_LIVE_UPDATE_INTERVAL_MS;
  _lastKnownHeight = Number.NaN;
  _sliderSendTimer;
  constructor(roomWidgetHandler, windowManagerComponent, assetLibraryCollection = null, localizationManager = null) {
    super(roomWidgetHandler, windowManagerComponent, assetLibraryCollection, localizationManager);
    this.handler.widget = this;
    this._sliderSendTimer = new Timer(CustomStackHeightWidget.SLIDER_LIVE_UPDATE_INTERVAL_MS, 1);
    this._sliderSendTimer.addEventListener?.(TimerEvent.TIMER_COMPLETE, this.onSliderSendTimer);
  }
  dispose() {
    this.destroyWindow();
    if (this._sliderSendTimer != null) {
      this._sliderSendTimer.stop();
      this._sliderSendTimer.removeEventListener?.(TimerEvent.TIMER_COMPLETE, this.onSliderSendTimer);
      this._sliderSendTimer = null;
    }
    super.dispose();
  }
  get mainWindow() {
    return this._window;
  }
  open(furniId, lastKnownHeight, r, a) {
    this._furniId = furniId;
    lastKnownHeight = Math.min(lastKnownHeight, CustomStackHeightWidget.MAX_HEIGHT);
    this.resetInteractionState();
    if (this._window == null) {
      this.createWindow();
    }
    if (this._window == null) return;
    this.walkTileContainer.visible = r;
    if (r) {
      this._ignoreCheckboxEvents = true;
      if (a) {
        this.multiWalkCheckbox.select();
      } else {
        this.multiWalkCheckbox.unselect();
      }
      this._ignoreCheckboxEvents = false;
    }
    this._window.height = r ? this._window.limits.maxHeight : this._window.limits.minHeight;
    let s = r ? "walk" : "stack";
    this._lastKnownHeight = lastKnownHeight;
    this._window.caption = this.localizations?.getLocalization(`widget.custom.${s}.height.title`) ?? "";
    this._window.findChildByName("height_text").caption =
      this.localizations?.getLocalization(`widget.custom.${s}.height.text`) ?? "";
    this.setInputHeightCaption(lastKnownHeight.toString());
    this.updateSlider();
    this._window.visible = true;
  }
  hide() {
    if (this._window != null) {
      this.resetInteractionState();
      this._window.visible = false;
    }
  }
  updateHeight(e, t) {
    if (this._furniId === e) {
      this._lastKnownHeight = t;
      if (this.canApplyLiveHeight()) {
        this.altitude = t;
      }
    }
  }
  get handler() {
    return this._handler;
  }
  createWindow() {
    if (this._window == null) {
      this._window = this.windowManager?.buildFromXML(this.assets?.getAssetByName("custom_stack_height_xml")?.content);
      if (this._window != null) {
        this._window.procedure = this.windowProcedure;
        this._window.center();
        this.multiWalkCheckbox.addEventListener(WindowEvent.WINDOW_EVENT_SELECTED, this.onMultiWalkChange);
        this.multiWalkCheckbox.addEventListener(WindowEvent.WINDOW_EVENT_UNSELECTED, this.onMultiWalkChange);
        this.inputHeightField.addEventListener(WindowEvent.WINDOW_EVENT_CHANGE, this.onInputHeightChange);
        this.inputHeightField.addEventListener(WindowEvent.WINDOW_EVENT_UNFOCUS, this.onInputHeightUnfocus);
        this.inputHeightField.addEventListener(WindowEvent.WINDOW_EVENT_UNFOCUSED, this.onInputHeightUnfocus);
      }
    }
  }
  onMultiWalkChange = __name((e) => {
    if (!this._ignoreCheckboxEvents) {
      this.handler.container?.connection?.send(
        new SetCustomStackingHeightComposer([this._furniId, this.currentHeight, this.multiWalkMode]),
      );
    }
  }, "onMultiWalkChange");
  destroyWindow() {
    if (this._window != null) {
      this.cancelPendingSliderSend();
      this.multiWalkCheckbox.removeEventListener(WindowEvent.WINDOW_EVENT_SELECTED, this.onMultiWalkChange);
      this.multiWalkCheckbox.removeEventListener(WindowEvent.WINDOW_EVENT_UNSELECTED, this.onMultiWalkChange);
      this.inputHeightField.removeEventListener(WindowEvent.WINDOW_EVENT_CHANGE, this.onInputHeightChange);
      this.inputHeightField.removeEventListener(WindowEvent.WINDOW_EVENT_UNFOCUS, this.onInputHeightUnfocus);
      this.inputHeightField.removeEventListener(WindowEvent.WINDOW_EVENT_UNFOCUSED, this.onInputHeightUnfocus);
      this._window.procedure = null;
      this._window.dispose();
      this._window = null;
    }
    this.resetInteractionState();
  }
  windowProcedure = __name((e, t) => {
    if (!(t == null || this._window == null))
      if (e.type === WindowMouseEvent.CLICK)
        switch (t.name) {
          case "button_floor_level":
            this.cancelPendingSliderSend();
            this.discardInputHeightEdit();
            this.altitude = 0;
            this.sendCurrentHeight();
            break;
          case "button_above_stack":
            this.cancelPendingSliderSend();
            this.discardInputHeightEdit();
            this.handler.container?.connection?.send(new SetCustomStackingHeightComposer([this._furniId, -100]));
            break;
          case "button_move_down":
            this.cancelPendingSliderSend();
            this.discardInputHeightEdit();
            this.sendAdjacentHeightRequest(true);
            break;
          case "button_move_up":
            this.cancelPendingSliderSend();
            this.discardInputHeightEdit();
            this.sendAdjacentHeightRequest(false);
            break;
          case "header_button_close":
            this.destroyWindow();
            break;
          case "slider":
            this.discardInputHeightEdit();
            this.sliderButton.x = this.clampSliderButtonX(e.localX);
            this.updateHeightSelection();
            this.sendCurrentHeight();
            this._lastSliderSendTime = getTimer();
            break;
        }
      else if (e.type === WindowMouseEvent.DOWN)
        switch (t.name) {
          case "slider_button":
            this._isDraggingSlider = true;
            this.discardInputHeightEdit();
            this._sliderChangedDuringDrag = false;
            break;
        }
      else if (e.type === WindowMouseEvent.UP || e.type === WindowMouseEvent.UP_OUTSIDE)
        switch (t.name) {
          case "slider_button":
            this._isDraggingSlider = false;
            if (this._sliderChangedDuringDrag) {
              this.requestFinalSliderSend();
            }
            break;
        }
      else if (e.type === WindowMouseEvent.DOUBLE_CLICK)
        switch (t.name) {
          case "slider_button":
            this.discardInputHeightEdit();
            this.updateHeightSelection(true);
            this.sendCurrentHeight();
            this._lastSliderSendTime = getTimer();
            break;
        }
      else if (e.type === WindowEvent.WINDOW_EVENT_RELOCATED)
        switch (t.name) {
          case "slider_button":
            this.updateHeightSelection();
            if (this._isDraggingSlider) {
              this._sliderChangedDuringDrag = true;
              this.queueSliderLiveSend();
            }
            break;
        }
      else if (e.type === WindowKeyboardEvent.WINDOW_EVENT_KEY_DOWN && t.name === "input_height" && e.keyCode === 13) {
        this.cancelPendingSliderSend();
        this._hasUnsavedInputChanges = false;
        this.updateSlider();
        this.sendCurrentHeight();
      }
  }, "windowProcedure");
  sendCurrentHeight() {
    this.handler.container?.connection?.send(new SetCustomStackingHeightComposer([this._furniId, this.currentHeight]));
  }
  sendAdjacentHeightRequest(e) {
    this.handler.container?.connection?.send(new SetAdjacentCustomStackingHeightComposer(this._furniId, e));
  }
  get currentHeight() {
    return (this.currentHeightValue * 100) | 0;
  }
  get multiWalkMode() {
    return this.multiWalkCheckbox.isSelected;
  }
  updateSlider() {
    let t = this.currentHeightValue / CustomStackHeightWidget.SLIDER_RANGE;
    t = Math.min(t, 1);
    let r = this.slider.width - CustomStackHeightWidget.SLIDER_BUTTON_WIDTH;
    this._window.procedure = null;
    this.sliderButton.x = r * t;
    this._window.procedure = this.windowProcedure;
  }
  updateHeightSelection(e = false) {
    let t = e ? 1 : 100;
    let r = this.slider.width - CustomStackHeightWidget.SLIDER_BUTTON_WIDTH;
    let s = (this.clampSliderButtonX(this.sliderButton.x) / r) * CustomStackHeightWidget.SLIDER_RANGE * t;
    this.setInputHeightCaption((Math.trunc(s) / t).toString());
  }
  set altitude(e) {
    if (this._window != null) {
      this.setInputHeightCaption(e.toString());
      this.updateSlider();
    }
  }
  get walkTileContainer() {
    return this._window?.findChildByName("walktile_container");
  }
  get multiWalkCheckbox() {
    return this._window?.findChildByName("multiwalk_checkbox");
  }
  get inputHeightField() {
    return this._window?.findChildByName("input_height");
  }
  get slider() {
    return this._window?.findChildByName("slider");
  }
  get sliderButton() {
    return this._window?.findChildByName("slider_button");
  }
  get currentHeightValue() {
    let e = Number.parseFloat(this.inputHeightField.caption);
    return Number.isNaN(e) ? 0 : e;
  }
  onInputHeightChange = __name((e) => {
    if (!this._ignoreInputChangeEvents) {
      this._hasUnsavedInputChanges = true;
    }
  }, "onInputHeightChange");
  onInputHeightUnfocus = __name((e) => {
    if (this._hasUnsavedInputChanges && !Number.isNaN(this._lastKnownHeight)) {
      this.altitude = this._lastKnownHeight;
    }
    this._hasUnsavedInputChanges = false;
  }, "onInputHeightUnfocus");
  queueSliderLiveSend() {
    this._pendingLiveSliderSend = true;
    this.scheduleSliderSend();
  }
  requestFinalSliderSend() {
    this._pendingFinalSliderSend = true;
    this.scheduleSliderSend();
  }
  scheduleSliderSend() {
    if (this._sliderSendTimer == null) return;
    let e = getTimer() - this._lastSliderSendTime;
    if (e >= CustomStackHeightWidget.SLIDER_LIVE_UPDATE_INTERVAL_MS) {
      this.sendPendingSliderHeight();
      return;
    }
    this._sliderSendTimer.reset();
    this._sliderSendTimer.delay = Math.max(1, CustomStackHeightWidget.SLIDER_LIVE_UPDATE_INTERVAL_MS - e);
    this._sliderSendTimer.start();
  }
  onSliderSendTimer = __name((e) => {
    this.sendPendingSliderHeight();
  }, "onSliderSendTimer");
  sendPendingSliderHeight() {
    if (!(!this._pendingLiveSliderSend && !this._pendingFinalSliderSend)) {
      this.sendCurrentHeight();
      this._lastSliderSendTime = getTimer();
      this._pendingLiveSliderSend = false;
      if (!this._isDraggingSlider) {
        this._pendingFinalSliderSend = false;
      }
    }
  }
  cancelPendingSliderSend() {
    this._sliderSendTimer?.reset();
    this._pendingLiveSliderSend = false;
    this._pendingFinalSliderSend = false;
    this._isDraggingSlider = false;
    this._sliderChangedDuringDrag = false;
  }
  resetInteractionState() {
    this.cancelPendingSliderSend();
    this._hasUnsavedInputChanges = false;
    this._lastSliderSendTime = -CustomStackHeightWidget.SLIDER_LIVE_UPDATE_INTERVAL_MS;
  }
  canApplyLiveHeight() {
    return (
      !this._isDraggingSlider &&
      !this._hasUnsavedInputChanges &&
      !this._pendingFinalSliderSend &&
      !this._pendingLiveSliderSend
    );
  }
  discardInputHeightEdit() {
    this._hasUnsavedInputChanges = false;
  }
  setInputHeightCaption(e) {
    this._ignoreInputChangeEvents = true;
    this.inputHeightField.caption = e;
    this._ignoreInputChangeEvents = false;
  }
  clampSliderButtonX(e) {
    return Math.max(0, Math.min(e, this.slider.width - CustomStackHeightWidget.SLIDER_BUTTON_WIDTH));
  }
};
