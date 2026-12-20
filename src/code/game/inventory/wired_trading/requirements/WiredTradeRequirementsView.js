var WiredTradeRequirementsView = class WiredTradeRequirementsView {
  constructor(model) {
    this._model = model;
    this.claimRequirementsBubble();
    this.requirementsButton?.addEventListener(WindowMouseEvent.CLICK, this.onRequirementsClicked);
    this._offeringsTemplate = this.youGiveContainer?.getChildByName("offering_requirements_template");
    this.initializeStretchingWithParent(this._offeringsTemplate, false);
    this._offeringBorderMargins =
      (this._offeringsTemplate?.height ?? 0) -
      (this._offeringsTemplate?.findChildByName("requirements_definition")?.height ?? 0);
    this._offeringsTemplate?.parent?.removeChild(this._offeringsTemplate);
  }
  static {
    __name(this, "WiredTradeRequirementsView");
  }
  static _requirementViewPool = [];
  static MIN_BORDER_HEIGHT = 80;
  static BORDER_TOP_BOTTOM_OFFSET = 18;
  static MINIMALIZED_BORDER_WIDTH = 122;
  static NORMAL_BORDER_WIDTH = 180;
  _disposed = false;
  _bubble = null;
  _offeringsTemplate = null;
  _requirement = null;
  _youGiveRequirementsView = null;
  _youGetRequirementsView = null;
  _offeringBorderMargins = 0;
  _transitionTimer = null;
  get disposed() {
    return this._disposed;
  }
  get tradingModel() {
    if (this._model == null) throw new Error("WiredTradeRequirementsView has been disposed.");
    return this._model.tradingModel;
  }
  requirementsUpdated(requirement, bubbleVisible) {
    this.clear();
    this._requirement = requirement;
    let paymentOnly = requirement.isPaymentOnly();
    let tradeTypeLocalization = this.tradingModel.tradeTypeLocalization;
    if (this.bubbleTitle != null) {
      this.bubbleTitle.text = this.localization.getLocalizationWithParams(
        "inventory.wired_trading.requirements.title",
        "",
        "type",
        tradeTypeLocalization,
      );
    }
    let showYouGet = !paymentOnly || (this._requirement.youGetText != null && this._requirement.youGetText.length > 0);
    if (this.offeringContainersSeparator != null) {
      this.offeringContainersSeparator.visible = showYouGet;
    }
    if (this.youGetContainer != null) {
      this.youGetContainer.visible = showYouGet;
    }
    this._youGiveRequirementsView = WiredTradeRequirementsView.claimRequirementView(this._offeringsTemplate);
    this._youGiveRequirementsView.initialize(
      this._model,
      requirement.type,
      requirement.rules?.youGiveRule ?? null,
      null,
      OfferingRequirementsView.TYPE_GIVE,
    );
    if (this.youGiveContainer != null && this._youGiveRequirementsView.window != null) {
      this.youGiveContainer.addChild(this._youGiveRequirementsView.window);
      this.initializeStretchingWithParent(this._youGiveRequirementsView.window);
    }
    if (showYouGet) {
      let youGetRules = [];
      if (this._requirement.rules?.youGetRule != null) {
        youGetRules.push(this._requirement.rules.youGetRule);
      }
      this._youGetRequirementsView = WiredTradeRequirementsView.claimRequirementView(this._offeringsTemplate);
      this._youGetRequirementsView.initialize(
        this._model,
        requirement.type,
        youGetRules,
        this._requirement.youGetText,
        OfferingRequirementsView.TYPE_RECEIVE,
      );
      if (this.youGetContainer != null && this._youGetRequirementsView.window != null) {
        this.youGetContainer.addChild(this._youGetRequirementsView.window);
        this.initializeStretchingWithParent(this._youGetRequirementsView.window);
      }
    }
    this.requirementsStateUpdated();
    if (this.disclaimerTextHtml != null) {
      this.disclaimerTextHtml.visible = paymentOnly && showYouGet;
      if (this.disclaimerTextHtml.visible) {
        this.disclaimerTextHtml.text = this.localization.getLocalizationWithParams(
          "inventory.wired_trading.requirements.receive_text_disclaimer",
          "",
          "you_get_name",
          this.localization.getLocalization("inventory.wired_trading.requirements.receiving"),
        );
        this.resizeHtml(this.disclaimerTextHtml);
      }
    }
    if (this._bubble != null) {
      this._bubble.visible = bubbleVisible;
    }
  }
  requirementsStateUpdated() {
    if (this._requirement == null) return;
    let canAccept = this.tradingModel.canAccept;
    let extra = this.tradingModel.extra;
    if (this._requirement.rules?.type === TradeRequirementRulesType.MULTIPLIER) {
      if (this.requirementsMetHtml != null) {
        this.requirementsMetHtml.text = this.localization.getLocalizationWithParams(
          "inventory.wired_trading.requirements.indicator.multi",
          "",
          "times",
          String(this._requirement.rules.multiplier),
          "amount",
          String(extra),
        );
      }
    } else {
      if (canAccept) {
        if (this.requirementsMetHtml != null) {
          if (this._requirement.rules?.type === TradeRequirementRulesType.AUTO_MULTIPLIER && extra > 1) {
            this.requirementsMetHtml.text = this.localization.getLocalizationWithParams(
              "inventory.wired_trading.requirements.indicator.met_numbered",
              "",
              "amount",
              String(extra),
            );
          } else {
            this.requirementsMetHtml.text = this.localization.getLocalization(
              "inventory.wired_trading.requirements.indicator.met",
            );
          }
        }
      } else {
        if (this.requirementsMetHtml != null) {
          this.requirementsMetHtml.text = this.localization.getLocalization(
            "inventory.wired_trading.requirements.indicator.not_met",
          );
        }
      }
    }
    if (this.requirementsMetHtml != null) {
      this.resizeHtml(this.requirementsMetHtml);
    }
    if (this.requirementsMetIcon != null) {
      this.requirementsMetIcon.assetUri = canAccept ? "common_check_mark" : "common_cross_mark";
    }
    if (
      this.additionalTextHtml != null &&
      ((this.additionalTextHtml.visible = false),
      this._requirement.rules?.type === TradeRequirementRulesType.AUTO_MULTIPLIER)
    ) {
      this.additionalTextHtml.visible = true;
      let hintKey = this._requirement.isPaymentOnly()
        ? "inventory.wired_trading.requirements.auto_mode_hint_payment"
        : "inventory.wired_trading.requirements.auto_mode_hint_trade";
      this.additionalTextHtml.text = this.localization.getLocalizationWithParams(
        hintKey,
        "",
        "amount",
        String(this._requirement.rules.autoMultiplierMax),
      );
      this.resizeHtml(this.additionalTextHtml);
    }
    this.resizeRequirementContainers();
    this.recenter();
  }
  highlightRefresh() {
    this.highlight();
  }
  dispose() {
    if (!this._disposed) {
      this.clear();
      if (this._transitionTimer != null) {
        this._transitionTimer.reset();
        this._transitionTimer.removeEventListener(TimerEvent.TIMER, this.onTransitionTimer);
        this._transitionTimer.removeEventListener(TimerEvent.TIMER_COMPLETE, this.onTransitionTimerComplete);
        this._transitionTimer = null;
      }
      if (this.youGiveContainer != null && this._offeringsTemplate != null) {
        this.youGiveContainer.addChild(this._offeringsTemplate);
      }
      this.requirementsButton?.removeEventListener(WindowMouseEvent.CLICK, this.onRequirementsClicked);
      this._offeringsTemplate = null;
      this._bubble = null;
      this._model = null;
      this._requirement = null;
      this._disposed = true;
    }
  }
  claimRequirementsBubble() {
    let windowContainer = this.tradingModel.getWindowContainer();
    this._bubble = windowContainer?.findChildByName("trade_requirements_bubble");
    if (this._bubble != null) {
      this._bubble.visible = false;
      this.recenter();
    }
  }
  static claimRequirementView(offeringsTemplate) {
    let pooledView = WiredTradeRequirementsView._requirementViewPool.pop();
    return pooledView ?? new OfferingRequirementsView(offeringsTemplate?.clone());
  }
  static releaseRequirementView(offeringRequirementsView) {
    offeringRequirementsView.recycle();
    WiredTradeRequirementsView._requirementViewPool.push(offeringRequirementsView);
  }
  onRequirementsClicked = __name(() => {
    this.toggleVisibility();
  }, "onRequirementsClicked");
  toggleVisibility() {
    if (this._bubble != null) {
      this._bubble.visible = !this._bubble.visible;
    }
  }
  recenter() {
    let requirementsButton = this.requirementsButton;
    if (!(this._bubble == null || requirementsButton == null)) {
      this._bubble.x = requirementsButton.x + requirementsButton.width + 4;
      this._bubble.y = requirementsButton.y + requirementsButton.height / 2 - this._bubble.height / 2;
    }
  }
  clear() {
    if (this._youGiveRequirementsView != null) {
      if (this.youGiveContainer != null && this._youGiveRequirementsView.window != null) {
        this.youGiveContainer.removeChild(this._youGiveRequirementsView.window);
      }
      WiredTradeRequirementsView.releaseRequirementView(this._youGiveRequirementsView);
      this._youGiveRequirementsView = null;
    }
    if (this._youGetRequirementsView != null) {
      if (this.youGetContainer != null && this._youGetRequirementsView.window != null) {
        this.youGetContainer.removeChild(this._youGetRequirementsView.window);
      }
      WiredTradeRequirementsView.releaseRequirementView(this._youGetRequirementsView);
      this._youGetRequirementsView = null;
    }
    this._requirement = null;
  }
  resizeRequirementContainers() {
    let borderWidth = WiredTradeRequirementsView.NORMAL_BORDER_WIDTH;
    if (
      this.youGiveContainer?.visible &&
      this.youGetContainer?.visible &&
      this._youGiveRequirementsView?.canMinimalizeWidth &&
      this._youGetRequirementsView?.canMinimalizeWidth
    ) {
      borderWidth = WiredTradeRequirementsView.MINIMALIZED_BORDER_WIDTH;
    }
    if (this.youGiveContainer != null) {
      this.youGiveContainer.width = borderWidth;
    }
    if (this.youGetContainer != null) {
      this.youGetContainer.width = borderWidth;
    }
    let borderHeight = this._youGiveRequirementsView?.minBorderHeight ?? 0;
    if ((this._youGetRequirementsView?.minBorderHeight ?? 0) > borderHeight) {
      borderHeight = this._youGetRequirementsView?.minBorderHeight ?? borderHeight;
    }
    borderHeight += 2 * WiredTradeRequirementsView.BORDER_TOP_BOTTOM_OFFSET;
    if (borderHeight < WiredTradeRequirementsView.MIN_BORDER_HEIGHT) {
      borderHeight = WiredTradeRequirementsView.MIN_BORDER_HEIGHT;
    }
    if (this.offeringContainersSeparator != null) {
      this.offeringContainersSeparator.height = borderHeight;
    }
    borderHeight += this._offeringBorderMargins;
    if (this.youGiveContainer != null) {
      this.youGiveContainer.height = borderHeight;
    }
    if (this.youGetContainer != null) {
      this.youGetContainer.height = borderHeight;
    }
    this._youGiveRequirementsView?.centerActiveElement();
    this._youGetRequirementsView?.centerActiveElement();
  }
  resizeHtml(ihtmlTextController) {
    ihtmlTextController.height = ihtmlTextController.numLines * 15 + 2;
  }
  initializeStretchingWithParent(target, stretch = true) {
    if (target != null) {
      if (stretch && target.parent != null) {
        target.width = target.parent.width;
        target.height = target.parent.height;
      }
      target.setParamFlag(WindowParam.WINDOW_PARAM_RELATIVE_HORIZONTAL_SCALE_STRECH, stretch);
      target.setParamFlag(WindowParam.WINDOW_PARAM_RELATIVE_VERTICAL_SCALE_STRECH, stretch);
    }
  }
  static easeInOutCubic(elapsed, start, change, duration) {
    let progress = elapsed / duration;
    let eased = -(progress * 1.75 - 0.7) * (progress * 1.75 - 0.7) + 1;
    return start + change * eased;
  }
  highlight() {
    if (this._transitionTimer?.running) {
      this._transitionTimer.stop();
    }
    let highlightBorder = this.highlightBorder;
    if (highlightBorder == null) return;
    let durationMs = 500;
    let frameMs = 1e3 / 60;
    let frameCount = durationMs / frameMs;
    highlightBorder.visible = true;
    highlightBorder.blend = 0;
    if (this._transitionTimer != null) {
      this._transitionTimer.reset();
    } else {
      this._transitionTimer = new Timer(frameMs, frameCount);
      this._transitionTimer.addEventListener(TimerEvent.TIMER, this.onTransitionTimer);
      this._transitionTimer.addEventListener(TimerEvent.TIMER_COMPLETE, this.onTransitionTimerComplete);
    }
    this._transitionTimer.start();
  }
  onTransitionTimer = __name(() => {
    if (!(this._transitionTimer == null || this.highlightBorder == null)) {
      this.highlightBorder.blend = WiredTradeRequirementsView.easeInOutCubic(
        this._transitionTimer.currentCount,
        0,
        0.35,
        this._transitionTimer.repeatCount,
      );
    }
  }, "onTransitionTimer");
  onTransitionTimerComplete = __name(() => {
    if (this.highlightBorder != null) {
      this.highlightBorder.visible = false;
    }
  }, "onTransitionTimerComplete");
  get localization() {
    return this.tradingModel.localization;
  }
  get requirementsButton() {
    return this._model?.tradingModel.tradingView?.requirementsButton ?? null;
  }
  get bubbleTitle() {
    return this._bubble?.findChildByName("bubble_title");
  }
  get highlightBorder() {
    return this._bubble?.findChildByName("highlight_border");
  }
  get youGiveContainer() {
    return this._bubble?.findChildByName("you_give_container");
  }
  get offeringContainersSeparator() {
    return this._bubble?.findChildByName("offering_containers_separator");
  }
  get youGetContainer() {
    return this._bubble?.findChildByName("you_get_container");
  }
  get requirementsMetHtml() {
    return this._bubble?.findChildByName("req_met_text");
  }
  get requirementsMetIcon() {
    return this._bubble?.findChildByName("req_met_icon");
  }
  get additionalTextHtml() {
    return this._bubble?.findChildByName("additional_text");
  }
  get disclaimerTextHtml() {
    return this._bubble?.findChildByName("disclaimer_text");
  }
};
