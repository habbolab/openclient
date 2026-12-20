var SpinnerCatalogWidget = class SpinnerCatalogWidget extends CatalogWidget {
  static {
    __name(this, "SpinnerCatalogWidget");
  }
  static SPIN_BUTTONDOWN_HOLD_VALUE_STEP_DELAY_MS = 75;
  static DOUBLE_STEP_VALUE_THRESHOLD = 35;
  _catalog;
  _value = 1;
  _minValue = 1;
  _maxValue = 100;
  _spinHoldTimer = null;
  _moreButtonDown = false;
  _lessButtonDown = false;
  _valueChangedByTimer = false;
  _holdStartValue = 1;
  _skipSteps = [];
  _promoInfo = null;
  constructor(widgetWindow, catalog) {
    super(widgetWindow);
    this._catalog = catalog;
  }
  init() {
    return super.init()
      ? (this.attachWidgetView(CatalogWidgetEnum.SPINNER),
        this.window != null && ((this.window.visible = false), (this.window.procedure = this.spinnerWindowProcedure)),
        this._catalog.multiplePurchaseEnabled &&
          (this.window
            ?.findChildByName("text_value")
            ?.addEventListener(WindowKeyboardEvent.WINDOW_EVENT_KEY_UP, this.onInputEvent),
          this.events?.addEventListener?.(CatalogWidgetSpinnerEvent.RESET, this.onRequestResetEvent),
          this.events?.addEventListener?.(CatalogWidgetSpinnerEvent.SHOW, this.onShowEvent),
          this.events?.addEventListener?.(CatalogWidgetSpinnerEvent.HIDE, this.onHideEvent),
          this.events?.addEventListener?.(CatalogWidgetSpinnerEvent.SET_MAX, this.onSetMaxEvent),
          this.events?.addEventListener?.(CatalogWidgetSpinnerEvent.SET_MIN, this.onSetMinEvent),
          (this._spinHoldTimer = new Timer(SpinnerCatalogWidget.SPIN_BUTTONDOWN_HOLD_VALUE_STEP_DELAY_MS)),
          this._spinHoldTimer.addEventListener(TimerEvent.TIMER, this.onSpinnerTimerEvent),
          (this._promoInfo = this.window?.findChildByName("promo.info") ?? null)),
        true)
      : false;
  }
  dispose() {
    if (!this.disposed) {
      this._spinHoldTimer?.stop();
      this._spinHoldTimer?.removeEventListener(TimerEvent.TIMER, this.onSpinnerTimerEvent);
      this._spinHoldTimer = null;
      this.window
        ?.findChildByName("text_value")
        ?.removeEventListener(WindowKeyboardEvent.WINDOW_EVENT_KEY_UP, this.onInputEvent);
      this.events?.removeEventListener?.(CatalogWidgetSpinnerEvent.RESET, this.onRequestResetEvent);
      this.events?.removeEventListener?.(CatalogWidgetSpinnerEvent.SHOW, this.onShowEvent);
      this.events?.removeEventListener?.(CatalogWidgetSpinnerEvent.HIDE, this.onHideEvent);
      this.events?.removeEventListener?.(CatalogWidgetSpinnerEvent.SET_MAX, this.onSetMaxEvent);
      this.events?.removeEventListener?.(CatalogWidgetSpinnerEvent.SET_MIN, this.onSetMinEvent);
    }
    super.dispose();
  }
  refresh() {
    this._value = Math.max(this._value, this._minValue);
    this._value = Math.min(this._value, this._maxValue);
    this.events?.dispatchEvent?.(new CatalogWidgetSpinnerEvent(CatalogWidgetSpinnerEvent.VALUE_CHANGED, this._value));
    this.setValueText(String(this._value));
    if (this._promoInfo != null && this._catalog.bundleDiscountEnabled) {
      let discountItemsCount = this._catalog.utils.getDiscountItemsCount(this._value);
      let discountContainer = this.window?.findChildByName("discountContainer");
      if (discountContainer != null) {
        discountContainer.visible = discountItemsCount > 0;
      }
      this._catalog.localization?.registerParameter("shop.bonus.items.count", "amount", String(discountItemsCount));
    }
  }
  increaseValue() {
    let nextValue = this._value + 1;
    for (; this._skipSteps.indexOf(nextValue) !== -1;) nextValue++;
    this._value = nextValue;
  }
  decreaseValue() {
    let previousValue = this._value - 1;
    for (; this._skipSteps.indexOf(previousValue) !== -1;) previousValue--;
    this._value = previousValue;
  }
  setValueText(text) {
    let textValue = this._window?.findChildByName("text_value");
    if (textValue != null) {
      textValue.caption = text;
    }
  }
  onRequestResetEvent = __name((event) => {
    this._value = event.value;
    this._skipSteps = event.skipSteps ?? [];
    this.refresh();
  }, "onRequestResetEvent");
  onShowEvent = __name((event) => {
    if (this.window != null) {
      this.window.visible = true;
    }
  }, "onShowEvent");
  onHideEvent = __name((event) => {
    if (this.window != null) {
      this.window.visible = false;
    }
  }, "onHideEvent");
  onSetMaxEvent = __name((event) => {
    this._maxValue = event.value;
  }, "onSetMaxEvent");
  onSetMinEvent = __name((event) => {
    this._minValue = event.value;
  }, "onSetMinEvent");
  onSpinnerTimerEvent = __name((event) => {
    if (!this.disposed) {
      this._valueChangedByTimer = true;
      if (this._moreButtonDown) {
        this.increaseValue();
        if (this._value - this._holdStartValue > SpinnerCatalogWidget.DOUBLE_STEP_VALUE_THRESHOLD) {
          this.increaseValue();
        }
      }
      if (this._lessButtonDown) {
        this.decreaseValue();
        if (this._holdStartValue - this._value > SpinnerCatalogWidget.DOUBLE_STEP_VALUE_THRESHOLD) {
          this.decreaseValue();
        }
      }
      this.refresh();
    }
  }, "onSpinnerTimerEvent");
  spinnerWindowProcedure = __name((event) => {
    if (
      event.type !== WindowMouseEvent.CLICK &&
      event.type !== WindowMouseEvent.DOWN &&
      event.type !== WindowMouseEvent.UP &&
      event.type !== WindowMouseEvent.UP_OUTSIDE
    )
      return;
    let target = event.target;
    if (target != null)
      switch (target.name) {
        case "button_less":
          switch (event.type) {
            case WindowMouseEvent.DOWN:
              this._lessButtonDown = true;
              this._holdStartValue = this._value;
              this._spinHoldTimer?.start();
              break;
            case WindowMouseEvent.UP:
            case WindowMouseEvent.UP_OUTSIDE:
              this._lessButtonDown = false;
              this._spinHoldTimer?.stop();
              break;
            case WindowMouseEvent.CLICK:
              if (!this._valueChangedByTimer) {
                this.decreaseValue();
              }
              this.refresh();
              this._valueChangedByTimer = false;
              break;
          }
          break;
        case "button_more":
          switch (event.type) {
            case WindowMouseEvent.DOWN:
              this._moreButtonDown = true;
              this._holdStartValue = this._value;
              this._spinHoldTimer?.start();
              break;
            case WindowMouseEvent.UP:
            case WindowMouseEvent.UP_OUTSIDE:
              this._moreButtonDown = false;
              this._spinHoldTimer?.stop();
              break;
            case WindowMouseEvent.CLICK:
              if (!this._valueChangedByTimer) {
                this.increaseValue();
              }
              this.refresh();
              this._valueChangedByTimer = false;
              break;
          }
          break;
      }
  }, "spinnerWindowProcedure");
  onInputEvent = __name((event) => {
    let target = event.target;
    let parsedValue = Number.parseInt(target?.caption ?? "", 10);
    if (!Number.isNaN(parsedValue)) {
      this._value = parsedValue;
      this.refresh();
    }
  }, "onInputEvent");
};
