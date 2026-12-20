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
  open(furniId, lastKnownHeight, isWalkMode, isMultiWalk) {
    this._furniId = furniId;
    lastKnownHeight = Math.min(lastKnownHeight, CustomStackHeightWidget.MAX_HEIGHT);
    this.resetInteractionState();
    if (this._window == null) {
      this.createWindow();
    }
    if (this._window == null) return;
    this.walkTileContainer.visible = isWalkMode;
    if (isWalkMode) {
      this._ignoreCheckboxEvents = true;
      if (isMultiWalk) {
        this.multiWalkCheckbox.select();
      } else {
        this.multiWalkCheckbox.unselect();
      }
      this._ignoreCheckboxEvents = false;
    }
    this._window.height = isWalkMode ? this._window.limits.maxHeight : this._window.limits.minHeight;
    let heightType = isWalkMode ? "walk" : "stack";
    this._lastKnownHeight = lastKnownHeight;
    this._window.caption = this.localizations?.getLocalization(`widget.custom.${heightType}.height.title`) ?? "";
    this._window.findChildByName("height_text").caption =
      this.localizations?.getLocalization(`widget.custom.${heightType}.height.text`) ?? "";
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
  updateHeight(furniId, height) {
    if (this._furniId === furniId) {
      this._lastKnownHeight = height;
      if (this.canApplyLiveHeight()) {
        this.altitude = height;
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
  onMultiWalkChange = __name((event) => {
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
  windowProcedure = __name((event, target) => {
    if (!(target == null || this._window == null))
      if (event.type === WindowMouseEvent.CLICK)
        switch (target.name) {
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
            this.sliderButton.x = this.clampSliderButtonX(event.localX);
            this.updateHeightSelection();
            this.sendCurrentHeight();
            this._lastSliderSendTime = getTimer();
            break;
        }
      else if (event.type === WindowMouseEvent.DOWN)
        switch (target.name) {
          case "slider_button":
            this._isDraggingSlider = true;
            this.discardInputHeightEdit();
            this._sliderChangedDuringDrag = false;
            break;
        }
      else if (event.type === WindowMouseEvent.UP || event.type === WindowMouseEvent.UP_OUTSIDE)
        switch (target.name) {
          case "slider_button":
            this._isDraggingSlider = false;
            if (this._sliderChangedDuringDrag) {
              this.requestFinalSliderSend();
            }
            break;
        }
      else if (event.type === WindowMouseEvent.DOUBLE_CLICK)
        switch (target.name) {
          case "slider_button":
            this.discardInputHeightEdit();
            this.updateHeightSelection(true);
            this.sendCurrentHeight();
            this._lastSliderSendTime = getTimer();
            break;
        }
      else if (event.type === WindowEvent.WINDOW_EVENT_RELOCATED)
        switch (target.name) {
          case "slider_button":
            this.updateHeightSelection();
            if (this._isDraggingSlider) {
              this._sliderChangedDuringDrag = true;
              this.queueSliderLiveSend();
            }
            break;
        }
      else if (
        event.type === WindowKeyboardEvent.WINDOW_EVENT_KEY_DOWN &&
        target.name === "input_height" &&
        event.keyCode === 13
      ) {
        this.cancelPendingSliderSend();
        this._hasUnsavedInputChanges = false;
        this.updateSlider();
        this.sendCurrentHeight();
      }
  }, "windowProcedure");
  sendCurrentHeight() {
    this.handler.container?.connection?.send(new SetCustomStackingHeightComposer([this._furniId, this.currentHeight]));
  }
  sendAdjacentHeightRequest(moveDown) {
    this.handler.container?.connection?.send(new SetAdjacentCustomStackingHeightComposer(this._furniId, moveDown));
  }
  get currentHeight() {
    return (this.currentHeightValue * 100) | 0;
  }
  get multiWalkMode() {
    return this.multiWalkCheckbox.isSelected;
  }
  updateSlider() {
    let sliderRatio = this.currentHeightValue / CustomStackHeightWidget.SLIDER_RANGE;
    sliderRatio = Math.min(sliderRatio, 1);
    let sliderTravel = this.slider.width - CustomStackHeightWidget.SLIDER_BUTTON_WIDTH;
    this._window.procedure = null;
    this.sliderButton.x = sliderTravel * sliderRatio;
    this._window.procedure = this.windowProcedure;
  }
  updateHeightSelection(snapToWhole = false) {
    let scale = snapToWhole ? 1 : 100;
    let sliderTravel = this.slider.width - CustomStackHeightWidget.SLIDER_BUTTON_WIDTH;
    let selectedHeight =
      (this.clampSliderButtonX(this.sliderButton.x) / sliderTravel) * CustomStackHeightWidget.SLIDER_RANGE * scale;
    this.setInputHeightCaption((Math.trunc(selectedHeight) / scale).toString());
  }
  set altitude(altitude) {
    if (this._window != null) {
      this.setInputHeightCaption(altitude.toString());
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
    let value = Number.parseFloat(this.inputHeightField.caption);
    return Number.isNaN(value) ? 0 : value;
  }
  onInputHeightChange = __name((event) => {
    if (!this._ignoreInputChangeEvents) {
      this._hasUnsavedInputChanges = true;
    }
  }, "onInputHeightChange");
  onInputHeightUnfocus = __name((event) => {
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
    let elapsed = getTimer() - this._lastSliderSendTime;
    if (elapsed >= CustomStackHeightWidget.SLIDER_LIVE_UPDATE_INTERVAL_MS) {
      this.sendPendingSliderHeight();
      return;
    }
    this._sliderSendTimer.reset();
    this._sliderSendTimer.delay = Math.max(1, CustomStackHeightWidget.SLIDER_LIVE_UPDATE_INTERVAL_MS - elapsed);
    this._sliderSendTimer.start();
  }
  onSliderSendTimer = __name((event) => {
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
  setInputHeightCaption(caption) {
    this._ignoreInputChangeEvents = true;
    this.inputHeightField.caption = caption;
    this._ignoreInputChangeEvents = false;
  }
  clampSliderButtonX(x) {
    return Math.max(0, Math.min(x, this.slider.width - CustomStackHeightWidget.SLIDER_BUTTON_WIDTH));
  }
};
