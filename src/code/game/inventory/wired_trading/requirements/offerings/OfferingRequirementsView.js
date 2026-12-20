var OfferingRequirementsView = class OfferingRequirementsView {
  constructor(window) {
    this._window = window;
    this._requirementTemplate = this.rulesList?.removeListItemAt(0);
  }
  static {
    __name(this, "OfferingRequirementsView");
  }
  static RULE_VIEW_POOL = [];
  static TYPE_GIVE = 0;
  static TYPE_RECEIVE = 1;
  _disposed = false;
  _tradeRequirementsModel = null;
  _requirementType = 0;
  _offeringType = 0;
  _requirementTemplate = null;
  _rules = null;
  _text = null;
  _canMinimalizeWidth = false;
  _activeElement = null;
  _ruleViews = [];
  get disposed() {
    return this._disposed;
  }
  get canMinimalizeWidth() {
    return this._canMinimalizeWidth;
  }
  get minBorderHeight() {
    return this._activeElement?.height ?? 0;
  }
  get window() {
    return this._window;
  }
  initialize(tradeRequirementsModel, requirementType, rules, text, offeringType) {
    this._tradeRequirementsModel = tradeRequirementsModel;
    this._requirementType = requirementType;
    this._rules = rules;
    this._text = text;
    this._offeringType = offeringType;
    this._ruleViews = [];
    for (let i = 0; i < (rules?.length ?? 0); i++) {
      let rule = rules?.[i];
      if (rule == null || this._requirementTemplate == null) continue;
      let ruleView = OfferingRequirementsView.claimRuleView(this._requirementTemplate);
      ruleView.initialize(tradeRequirementsModel, this, rule, i);
      this._ruleViews.push(ruleView);
    }
    this.initializeUI();
  }
  recycle() {
    this._tradeRequirementsModel = null;
    this._requirementType = 0;
    this._rules = null;
    this._text = null;
    this._offeringType = 0;
    for (let ruleView of this._ruleViews) {
      let parent = ruleView.window?.parent;
      if (parent != null && ruleView.window != null) {
        parent.removeChild(ruleView.window);
      }
      OfferingRequirementsView.releaseRuleView(ruleView);
    }
    this._ruleViews = [];
    this.rulesList?.removeListItems();
  }
  centerActiveElement() {
    if (!(this._activeElement == null || this.requirementsBorder == null)) {
      this._activeElement.y = this.requirementsBorder.height / 2 - this._activeElement.height / 2;
      if (this._requirementType === TradeRequirement.TYPE_RULES && this._ruleViews.length === 1) {
        this._ruleViews[0]?.center(this.requirementsBorder.width - (this.rulesList?.x ?? 0) * 2);
      }
    }
  }
  dispose() {
    if (!this._disposed) {
      this.rulesList?.removeListItems();
      for (let ruleView of this._ruleViews) OfferingRequirementsView.releaseRuleView(ruleView);
      this._ruleViews = [];
      this._tradeRequirementsModel = null;
      this._window?.dispose();
      this._window = null;
      this._rules = null;
      this._text = null;
      this._requirementTemplate?.dispose();
      this._requirementTemplate = null;
      this._disposed = true;
    }
  }
  get localization() {
    return this._tradeRequirementsModel?.tradingModel.localization ?? null;
  }
  static claimRuleView(template) {
    let pooledView = OfferingRequirementsView.RULE_VIEW_POOL.pop();
    return pooledView ?? new OfferingRuleView(template.clone());
  }
  static releaseRuleView(offeringRuleView) {
    offeringRuleView.recycle();
    OfferingRequirementsView.RULE_VIEW_POOL.push(offeringRuleView);
  }
  initializeUI() {
    if (this._window != null) {
      if (this.rulesList != null) {
        this.rulesList.visible = false;
      }
      if (this.customText != null) {
        this.customText.visible = false;
      }
      if (this.anyAllText != null) {
        this.anyAllText.visible = false;
      }
      if (this.anyCoinsText != null) {
        this.anyCoinsText.visible = false;
      }
      if (this.anyFurniText != null) {
        this.anyFurniText.visible = false;
      }
      this._canMinimalizeWidth = false;
      this._activeElement = null;
      if (
        this._requirementType !== TradeRequirement.TYPE_RULES &&
        this._offeringType === OfferingRequirementsView.TYPE_GIVE
      ) {
        if (this._requirementType === TradeRequirement.TYPE_CREDIT_FURNI_ONLY) {
          if (this.anyCoinsText != null) {
            this.anyCoinsText.visible = true;
          }
          this._activeElement = this.anyCoinsText;
        } else {
          if (this._requirementType === TradeRequirement.TYPE_NON_CREDIT_FURNI) {
            if (this.anyFurniText != null) {
              this.anyFurniText.visible = true;
            }
            this._activeElement = this.anyFurniText;
          } else {
            if (this._requirementType === TradeRequirement.TYPE_ANY) {
              if (this.anyAllText != null) {
                this.anyAllText.visible = true;
              }
              this._activeElement = this.anyAllText;
            }
          }
        }
      } else {
        if ((this._rules?.length ?? 0) > 0 && this.rulesList != null) {
          this.rulesList.visible = true;
          this._activeElement = this.rulesList;
          for (let ruleView of this._ruleViews)
            if (ruleView.window != null) {
              this.rulesList.addListItem(ruleView.window);
            }
          this._canMinimalizeWidth = true;
          for (let rule of this._rules ?? [])
            if ((rule.nodes?.length ?? 0) !== 1) {
              this._canMinimalizeWidth = false;
              break;
            }
        }
        if (
          !(this.rulesList?.visible ?? false) &&
          this._text != null &&
          this._text.length > 0 &&
          this.customText != null
        ) {
          this.customText.visible = true;
          this.customText.text = this._text;
          this._activeElement = this.customText;
          this._canMinimalizeWidth = this.customText.textWidth <= 100;
        }
      }
      if (this.title != null) {
        this.title.text =
          this._offeringType === OfferingRequirementsView.TYPE_GIVE
            ? (this.localization?.getLocalization("inventory.wired_trading.requirements.offering") ?? "")
            : (this.localization?.getLocalization("inventory.wired_trading.requirements.receiving") ?? "");
      }
      this.centerActiveElement();
    }
  }
  get title() {
    return this._window?.findChildByName("offerings_title");
  }
  get requirementsBorder() {
    return this._window?.findChildByName("requirements_definition");
  }
  get rulesList() {
    return this._window?.findChildByName("rules_list");
  }
  get customText() {
    return this._window?.findChildByName("custom_text");
  }
  get anyFurniText() {
    return this._window?.findChildByName("any_furni_text");
  }
  get anyCoinsText() {
    return this._window?.findChildByName("any_coins_text");
  }
  get anyAllText() {
    return this._window?.findChildByName("any_all_text");
  }
};
