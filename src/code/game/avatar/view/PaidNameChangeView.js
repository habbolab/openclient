var PaidNameChangeView = class {
  constructor(manager, communication) {
    this._manager = manager;
    this._communication = communication;
    this._events = [
      new PaidNameChangeOfferMessageEvent((event) => {
        if (event instanceof PaidNameChangeOfferMessageEvent) {
          this._offer = event.offer;
          this.refresh();
        }
      }),
      new UserNameReservationsMessageEvent((event) => {
        if (event instanceof UserNameReservationsMessageEvent) {
          this._reservations = event.reservations;
          if (this._state.kind === "releasing") {
            this._state = { kind: "idle" };
          }
          this._reservedNamesList?.render(this._reservations);
          this.refresh();
        }
      }),
      new UserRightsMessageEvent(() => queueMicrotask(this.onNameChangePurseUpdate)),
      new CheckUserNameResultMessageEvent((event) => {
        if (event instanceof CheckUserNameResultMessageEvent) {
          this.onNameChangeCheckResult(event);
        }
      }),
      new PurchaseNameChangeResultMessageEvent((event) => {
        if (event instanceof PurchaseNameChangeResultMessageEvent && this._state.kind === "purchasing") {
          this.onPurchaseNameChangeResult(event);
        }
      }),
    ];
    for (let event of this._events) this._communication.addHabboConnectionMessageEvent(event);
  }
  static {
    __name(this, "PaidNameChangeView");
  }
  _events;
  _offer = null;
  _reservations = null;
  _showingReservations = false;
  _state = { kind: "idle" };
  _window = null;
  _confirm = null;
  _input = null;
  _reservedNamesList = null;
  _message = "";
  _rulesTip = null;
  _preview = null;
  get available() {
    return this._offer != null;
  }
  open() {
    if (this._window != null) {
      this._window.activate();
      return;
    }
    let assetByName = this._manager.assets.getAssetByName("avatar_editor_paid_name_change");
    if (!(assetByName instanceof XmlAsset) || !(assetByName.content instanceof xmlFactory)) return;
    let window = this._manager.windowManager.buildFromXML(assetByName.content);
    if (window == null) return;
    this._window = window;
    this._manager.catalog?.events.addEventListener?.(
      PurseUpdateEvent.CATALOG_PURSE_UPDATE,
      this.onNameChangePurseUpdate,
    );
    this._input = window.findChildByName("new_name");
    let childByName = window.findChildByName("reservations");
    if (WindowTypeGuards.isWindowContainer(childByName)) {
      this._reservedNamesList = new ReservedNamesListView(
        childByName,
        this.localize("avatareditor.name.release", "Release name"),
      );
    }
    if (this._input != null) {
      this._input.maxChars = this.nameLength("max", 15);
    }
    window.procedure = this.onWindowEvent;
    window.caption = this.localize("tutorial.name_change.title.main", "Change your name");
    this._preview = new NameChangePreview(this._manager, window);
    this.showInstructions();
    this.setCaption(
      "current_name",
      this.localize(
        "avatareditor.name.currently",
        `Currently ${this._manager.sessionData?.userName ?? ""}`,
        "name",
        this._manager.sessionData?.userName ?? "",
      ),
    );
    this.setCaption("price_label", this.localize("catalog.purchase.confirmation.dialog.cost", "Price"));
    this.setCaption("name_rules", this.localize("avatareditor.name.rules", "Name rules"));
    let childByName2 = window.findChildByName("name_rules");
    let childByName3 = window.findChildByName("name_field");
    let nameLengthLabel = window.findChildByName("name_length");
    if (childByName2 && childByName3 && nameLengthLabel) {
      childByName2.immediateClickMode = false;
      childByName2.x = childByName3.right - childByName2.width;
      nameLengthLabel.width = Math.max(0, childByName2.x - nameLengthLabel.x - 6);
    }
    this.setCaption("close_requirements", this.localize("generic.close", "Close"));
    this.setCaption("manage_reserved", this.localize("avatareditor.name.reserved_names", "Reserved names"));
    this.setCaption("show_reserved", this.localize("avatareditor.name.reserved_names", "Reserved names"));
    this._rulesTip = window.findChildByName("rules_tip");
    if (this._rulesTip) {
      window.desktop.addChild(this._rulesTip);
    }
    this.setCaption("back_reservations", this.localize("generic.back", "Back"));
    this.setCaption("check_name", this.localize("avatareditor.name.check_availability", "Check availability"));
    this.setCaption("purchase_name", this.localize("avatareditor.name.review", "Review change"));
    this.setCaption(
      "reserved_empty",
      this.localize("profile.namechange.nopreviousnames", "You have no reserved names."),
    );
    this.setCaption("reserved_names_label", this.localize("avatareditor.name.reserved_names", "Reserved names"));
    this._reservedNamesList?.render(this._reservations ?? []);
    this.refresh();
    window.center();
    window.activate();
  }
  dispose() {
    this.close();
    for (let event of this._events) this._communication.removeHabboConnectionMessageEvent(event);
  }
  onNameChangePurseUpdate = __name(() => {
    this.refresh();
  }, "onNameChangePurseUpdate");
  close() {
    this._manager.catalog?.events.removeEventListener?.(
      PurseUpdateEvent.CATALOG_PURSE_UPDATE,
      this.onNameChangePurseUpdate,
    );
    this._showingReservations = false;
    this._confirm?.dispose();
    this._confirm = null;
    this.hideRulesTip();
    this._rulesTip?.dispose();
    this._rulesTip = null;
    this._preview?.dispose();
    this._preview = null;
    this._reservedNamesList?.dispose();
    this._window?.dispose();
    this._window = null;
    this._input = null;
    this._reservedNamesList = null;
    if (this._state.kind !== "purchasing" && this._state.kind !== "releasing") {
      this._state = { kind: "idle" };
      this._message = "";
    }
  }
  nameLength(kind, fallback) {
    return this._manager.getInteger(`register.name.${kind}_length`, fallback);
  }
  localize(key, fallback, ...params) {
    let localization = this._manager.localization;
    if (!localization?.hasLocalization(key)) return fallback;
    let localizationWithParams = localization.getLocalizationWithParams(key, fallback, ...params);
    return localizationWithParams && localizationWithParams !== key && localizationWithParams !== `\${${key}}`
      ? localizationWithParams
      : fallback;
  }
  showInstructions() {
    let minLength = this.nameLength("min", 3);
    let maxLength = this.nameLength("max", 15);
    this.setCaption("new_name_label", this.localize("avatareditor.name.new_habbo_name", "New Habbo name"));
    this.setCaption("about_title", this.localize("avatareditor.name.rules", "Name rules"));
    let lengthText =
      minLength === 3 && maxLength === 15
        ? this.localize("profile.namechange.description03", "3-15 characters")
        : this.localize(
            "login.create_avatar.choose_name.character_count",
            `${minLength}-${maxLength} characters.`,
            "minLength",
            String(minLength),
            "maxLength",
            String(maxLength),
          );
    this.setCaption("name_length", lengthText);
    let property = this._manager.getProperty("register.allowed.characters") || "_-=?!@:.";
    let allowedText =
      property === "_-=?!@:."
        ? this.localize(
            "profile.namechange.description02",
            "Your name can contain lowercase and uppercase letters, numbers, and the characters _-=?!@:.",
          )
        : this.localize(
            "avatareditor.name.allowed_characters",
            `Your name can contain letters, numbers, and the characters ${property}`,
            "characters",
            property,
          );
    let reservationsHelp = this.localize(
      "avatareditor.name.reservations_help",
      "Your old name stays reserved for you. Releasing it lets another Habbo use it.",
    );
    this.setCaption(
      "reserved_help",
      this.localize("avatareditor.name.release_help", "Releasing a name lets another Habbo use it."),
    );
    let rulesText = [lengthText, allowedText].join(`
`);
    let infoText = [
      this.localize("avatareditor.name.cooldown", "You can change again in 30 days."),
      this.localize("profile.namechange.description05", "Your friends will see your new name right away."),
      reservationsHelp,
    ].join(`
`);
    this.setCaption(
      "about_text",
      rulesText +
        `

` +
        infoText,
    );
  }
  get creditsPrice() {
    return this._offer && this._offer.credits > 0
      ? `${this._offer.credits} ${this.localize("purse_coins", "Credits")}`
      : "";
  }
  get currencyPrice() {
    let offer = this._offer;
    if (!offer || offer.currency <= 0) return "";
    let activityPointName =
      this._manager.catalog?.getActivityPointName(offer.nameChangeActivityPointType) ||
      (offer.nameChangeActivityPointType === 5
        ? this.localize("achievements.activitypoint.5", "Diamonds")
        : this.localize("avatareditor.name.points", "points"));
    return `${offer.currency} ${activityPointName}`;
  }
  get price() {
    return (
      [this.creditsPrice, this.currencyPrice].filter(Boolean).join(" + ") ||
      this.localize("catalog.purchase.price.none", "Free!")
    );
  }
  get requirements() {
    return new PaidNameChangeRequirements(
      this._offer,
      this._reservations?.length ?? null,
      this._manager.sessionData?.clubLevel ?? 0,
      this._manager.catalog?.getPurse(),
    );
  }
  refresh() {
    let window = this._window;
    if (!window) return;
    let requirements = this.requirements;
    let blocked = requirements.blockingReason != null;
    if (blocked) {
      this.hideRulesTip();
      if (this._state.kind === "checked" && !this._showingReservations) {
        this._confirm?.dispose();
        this._confirm = null;
      }
      if (this._state.kind === "checking" || this._state.kind === "checked") {
        this._state = { kind: "idle" };
        this._message = "";
      }
    }
    let busy = this._state.kind !== "idle" && this._state.kind !== "checked";
    let canEdit = !busy && !blocked;
    let checked = canEdit && this._state.kind === "checked";
    let childByName = window.findChildByName("available_icon");
    if (childByName != null) {
      childByName.visible = checked;
    }
    this.setEnabled("new_name", canEdit);
    this.setEnabled("check_name", canEdit && !checked && this.enteredName.length >= this.nameLength("min", 3));
    this.setEnabled("purchase_name", checked);
    this._reservedNamesList?.updateReservedCount(this._offer?.reservationLimit ?? 0, !busy);
    this.setVisible("check_name", !checked);
    this.setVisible("purchase_name", checked);
    let creditsPrice = this.creditsPrice;
    let currencyPrice = this.currencyPrice;
    this.setVisible("credit_icon", !!creditsPrice);
    this.setVisible("credits", !!creditsPrice || !currencyPrice);
    this.setVisible("plus", !!creditsPrice && !!currencyPrice);
    this.setVisible("currency_icon", !!currencyPrice && this._offer?.nameChangeActivityPointType === 5);
    this.setVisible("currency", !!currencyPrice);
    this.setCaption("credits", creditsPrice || (currencyPrice ? "" : this.price));
    this.setCaption("currency", currencyPrice);
    let loading = requirements.blockingReason === "loading";
    this.setCaption(
      "name_status",
      loading
        ? this.localize("avatareditor.name.checking_requirements", "Checking requirements\u2026")
        : this._message || this.localize("avatareditor.name.cooldown", "You can change again in 30 days."),
    );
    let childByName2 = window.findChildByName("name_form");
    let childByName3 = window.findChildByName("requirements");
    let costs = window.findChildByName("costs");
    if (!(
      !WindowTypeGuards.isWindowContainer(childByName2) ||
      !WindowTypeGuards.isWindowContainer(childByName3) ||
      !costs
    )) {
      childByName3.visible = blocked && !loading && !this._showingReservations;
      childByName2.visible = !childByName3.visible && !this._showingReservations;
      this.setVisible("preview", !this._showingReservations);
      this.setVisible("reservations", this._showingReservations);
      window.width = childByName3.visible ? 500 : 480;
      if (childByName3.visible) {
        requirements.render(childByName3, costs, this.price, this.localize.bind(this));
        window.height = 46 + childByName3.height;
      } else {
        if (childByName2.visible) {
          if (costs.parent !== childByName2) {
            childByName2.addChild(costs);
          }
          costs.x = 184;
          costs.y = 129;
          this.updateNameStatusLayout();
        } else {
          window.height = 50 + (this._reservedNamesList?.height ?? 220);
        }
      }
      if (this._preview) {
        this._preview.name = blocked ? "" : this.enteredName;
        this._preview.update();
      }
    }
  }
  updateNameStatusLayout() {
    let window = this._window;
    let childByName = window?.findChildByName("name_status");
    if (!window || !WindowTypeGuards.isTextWindow(childByName)) return;
    let extraHeight = Math.max(0, Math.ceil(childByName.textHeight) + 6 - 31);
    childByName.height = 31 + extraHeight;
    let childByName2 = window.findChildByName("name_form");
    if (childByName2) {
      childByName2.height = 224 + extraHeight;
    }
    for (let [controlName, baseY] of [
      ["footer_rule", 191],
      ["show_reserved", 201],
      ["check_name", 197],
      ["purchase_name", 197],
    ]) {
      let childByName = window.findChildByName(controlName);
      if (childByName) {
        childByName.y = baseY + extraHeight;
      }
    }
    window.height = 270 + extraHeight;
  }
  setVisible(name, visible) {
    let childByName = this._window?.findChildByName(name);
    if (childByName) {
      childByName.visible = visible;
    }
  }
  toggleRulesTip(anchor) {
    let rulesTip = this._rulesTip;
    if (!rulesTip) return;
    if (rulesTip.visible) {
      this.hideRulesTip();
      return;
    }
    let childByName = rulesTip.findChildByName("about_scroll");
    let childByName2 = rulesTip.findChildByName("about_text");
    if (!childByName || !childByName2) return;
    let flashRectangle = new FlashRectangle();
    anchor.getGlobalRectangle(flashRectangle);
    let desktop = anchor.desktop;
    let margin = 5;
    let spaceBelow = desktop.height - flashRectangle.bottom - 2 * margin;
    let spaceAbove = flashRectangle.top - 2 * margin;
    let contentHeight = childByName.y + childByName2.height + 20;
    let placeBelow = contentHeight <= spaceBelow || spaceBelow >= spaceAbove;
    rulesTip.height = Math.min(contentHeight, Math.max(60, placeBelow ? spaceBelow : spaceAbove));
    childByName.height = rulesTip.height - childByName.y - 20;
    rulesTip.x = Math.max(
      margin,
      Math.min(flashRectangle.right - rulesTip.width, desktop.width - rulesTip.width - margin),
    );
    rulesTip.y = placeBelow ? flashRectangle.bottom + margin : flashRectangle.top - rulesTip.height - margin;
    rulesTip.direction = placeBelow ? "up" : "down";
    rulesTip.pointerOffset = Math.round(
      flashRectangle.x + flashRectangle.width / 2 - rulesTip.x - rulesTip.width / 2 - 8,
    );
    desktop.setChildIndex(rulesTip, desktop.numChildren - 1);
    rulesTip.visible = true;
    this._manager.context.displayObjectContainer_?.stage?.addEventListener(
      FlashMouseEvent.MOUSE_DOWN,
      this.onNameChangeStageMouseDown,
    );
  }
  onNameChangeStageMouseDown = __name((event) => {
    if (!(event instanceof FlashMouseEvent)) return;
    let flashPoint = new FlashPoint(event.stageX, event.stageY);
    if (
      !this._window?.findChildByName("name_rules")?.hitTestGlobalPoint(flashPoint) &&
      !this._rulesTip?.hitTestGlobalPoint(flashPoint)
    ) {
      this.hideRulesTip();
    }
  }, "onNameChangeStageMouseDown");
  hideRulesTip() {
    if (this._rulesTip?.visible) {
      this._rulesTip.visible = false;
      this._manager.context.displayObjectContainer_?.stage?.removeEventListener(
        FlashMouseEvent.MOUSE_DOWN,
        this.onNameChangeStageMouseDown,
      );
    }
  }
  showPanel(panel) {
    this.hideRulesTip();
    this._showingReservations = panel === "reservations";
    this.refresh();
  }
  get enteredName() {
    return this._input?.text.trim() ?? "";
  }
  setCaption(name, caption) {
    let childByName = this._window?.findChildByName(name);
    if (childByName != null) {
      childByName.caption = caption;
    }
  }
  setEnabled(name, enabled) {
    let childByName = this._window?.findChildByName(name);
    if (enabled) {
      childByName?.enable();
    } else {
      childByName?.disable();
    }
  }
  onWindowEvent = __name((event, target) => {
    if (!(event instanceof WindowEvent) || target == null) return;
    let control = target;
    if (control === this._window && event.type === WindowEvent.WINDOW_EVENT_RELOCATED) {
      this.hideRulesTip();
    }
    if (event.type === WindowEvent.WINDOW_EVENT_CHANGE && control.name === "new_name") {
      if (this._state.kind === "checked") {
        this._state = { kind: "idle" };
      }
      this._message = "";
      this.refresh();
      return;
    }
    if (event.type === WindowMouseEvent.CLICK)
      switch (control.name) {
        case "close_requirements":
        case "header_button_close":
          this.close();
          break;
        case "check_name":
          this.checkName();
          break;
        case "purchase_name":
          this.purchaseName();
          break;
        case "name_rules":
          this.toggleRulesTip(control);
          break;
        case "manage_reserved":
        case "show_reserved":
          this.showPanel("reservations");
          break;
        case "back_reservations":
          this.showPanel("name_form");
          break;
        case "free_name":
          this.freeReservedName(control.id);
          break;
      }
  }, "onWindowEvent");
  checkName() {
    if (!["idle", "checked"].includes(this._state.kind) || this.requirements.blockingReason != null) return;
    let enteredName = this.enteredName;
    if (!(enteredName.length < this.nameLength("min", 3))) {
      if (enteredName === this._manager.sessionData?.userName) {
        this._message = this.localize(
          "hotel_merge.name_change.current",
          `Your current name is ${enteredName}`,
          "name",
          enteredName,
        );
        this.refresh();
        return;
      }
      this._state = { kind: "checking", name: enteredName };
      if (this._communication.connection?.send(new CheckUserNameMessageComposer(enteredName))) {
        this._message = this.localize("help.tutorial.name.wait_while_checking", "Checking username\u2026");
      } else {
        this._state = { kind: "idle" };
        this._message = this.localize(
          "help.tutorial.name.merge_hotel.down",
          "We're currently having technical problems verifying new Habbo names. Please try again in a few minutes!",
        );
      }
      this.refresh();
    }
  }
  onNameChangeCheckResult(event) {
    let parser = event.getParser();
    if (this._state.kind !== "checking" || this._state.name.toLowerCase() !== parser.name.toLowerCase()) return;
    let name = parser.name;
    let reserved = this._reservations?.some((reservation) => reservation.reservedName === name);
    let differsOnlyInCase =
      name.toLowerCase() === this._manager.sessionData?.userName.toLowerCase() &&
      name !== this._manager.sessionData?.userName;
    let nameRejected =
      parser.resultCode === CheckUserNameResultMessageEvent.ERROR_NAME_IN_USE ||
      parser.resultCode === CheckUserNameResultMessageEvent.ERROR_NAME_NOT_VALID;
    let accepted =
      parser.resultCode === CheckUserNameResultMessageEvent.NAME_OK ||
      (nameRejected && (reserved || differsOnlyInCase));
    if (accepted && this._input != null) {
      this._input.text = name;
    }
    this._state = accepted && this._window != null ? { kind: "checked", name } : { kind: "idle" };
    this._message = accepted
      ? this.localize("help.tutorial.name.available", `Habbo name ${name} is free, so you can get it.`, "name", name)
      : this.getNameCheckErrorMessage(parser.resultCode);
    this.refresh();
  }
  getNameCheckErrorMessage(resultCode) {
    switch (resultCode) {
      case CheckUserNameResultMessageEvent.ERROR_NAME_REQUIRED:
      case CheckUserNameResultMessageEvent.ERROR_NAME_TOO_SHORT:
        return this.localize(
          "login.create_avatar.choose_name.name_too_short",
          "Sorry, the name you picked is too short.",
        );
      case CheckUserNameResultMessageEvent.ERROR_NAME_TOO_LONG:
        return this.localize(
          "login.create_avatar.choose_name.name_too_long",
          "Sorry, the name you picked is too long.",
        );
      case CheckUserNameResultMessageEvent.ERROR_NAME_NOT_VALID:
        return this.localize(
          "login.create_avatar.choose_name.invalid_name",
          "Sorry, the name you picked cannot be used.",
        );
      case CheckUserNameResultMessageEvent.ERROR_NAME_IN_USE:
        return this.localize(
          "login.create_avatar.choose_name.name_already_in_use",
          "Sorry, the name you picked is already in use.",
        );
      case CheckUserNameResultMessageEvent.ERROR_NAME_CHANGE_NOT_ALLOWED:
        return this.localize(
          "login.create_avatar.choose_name.change_not_allowed",
          "The hotel does not allow a username change on this account.",
        );
      default:
        return this.localize(
          "help.tutorial.name.merge_hotel.down",
          "We're currently having technical problems verifying new Habbo names. Please try again in a few minutes!",
        );
    }
  }
  purchaseName() {
    if (this._state.kind !== "checked" || this.requirements.blockingReason != null) return;
    let name = this._state.name;
    if (this.enteredName.toLowerCase() !== name.toLowerCase()) return;
    let price = this.price;
    let summary = [
      this.localize("profile.namechange.beforepurchase01", "Are you sure you want to change your name?"),
      `${this.localize("profile.namechange.beforepurchase02", "Your new name will be:")} ${name}`,
      `${this.localize("catalog.purchase.confirmation.dialog.cost", "Price:")} ${price}`,
    ].join(`
`);
    this.confirm(summary, () => {
      if (!(
        this._state.kind !== "checked" ||
        this._state.name !== name ||
        this.price !== price ||
        this.requirements.blockingReason != null ||
        this._communication.connection == null
      )) {
        this._state = { kind: "purchasing" };
        this._message = this.localize("generic.processing.purchase", "Processing purchase");
        this.refresh();
        this._communication.connection.send(new PurchaseNameChangeMessageComposer(name));
      }
    });
  }
  freeReservedName(reservedNameId) {
    if (!["idle", "checked"].includes(this._state.kind)) return;
    let reservation = this._reservations?.find((entry) => entry.reservedNameId === reservedNameId);
    if (reservation == null) return;
    let summary = [
      this.localize(
        "profile.notification.freeupname",
        "Are you sure you want to free up this name for other Habbos to use?",
      ),
      reservation.reservedName,
    ].join(`
`);
    this.confirm(summary, () => {
      if (!(!this._reservations?.includes(reservation) || this._communication.connection == null)) {
        this._state = { kind: "releasing" };
        this._message = "";
        this.refresh();
        this._communication.connection.send(new ReleaseNameReservationMessageComposer(reservation.reservedNameId));
      }
    });
  }
  confirm(summary, onConfirm) {
    if (this._confirm == null) {
      this._confirm = this._manager.windowManager.confirmWithModal(
        this.localize("tutorial.name_change.title.main", "Change your name"),
        summary,
        HabboAlertDialogFlag.BUTTON_OK |
          HabboAlertDialogFlag.BUTTON_CANCEL |
          HabboAlertDialogFlag.TEXT_TITLE |
          HabboAlertDialogFlag.TEXT_SUMMARY,
        (dialog, event) => {
          if (event instanceof WindowEvent) {
            dialog.dispose();
            this._confirm = null;
            if (event.type === WindowEvent.WINDOW_EVENT_OK) {
              onConfirm();
            }
          }
        },
      );
    }
  }
  onPurchaseNameChangeResult(event) {
    this._state = { kind: "idle" };
    if (event.result === PaidNameChangeResult.SUCCESS) {
      this.close();
      this._message = "";
      let connection = this._communication.connection;
      connection?.send(new InfoRetrieveMessageComposer());
      let userId = this._manager.sessionData?.userId;
      if (userId != null) {
        connection?.send(new GetExtendedProfileMessageComposer(userId, false));
      }
      return;
    }
    let nameUnavailable =
      event.result === PaidNameChangeResult.NAME_IN_USE || event.result === PaidNameChangeResult.NAME_RESERVED;
    this._message = nameUnavailable
      ? this.localize(
          "login.create_avatar.choose_name.name_already_in_use",
          "Sorry, the name you picked is already in use.",
        )
      : this.localize(
          "profile.namechange.beforepurchase04",
          "Something went wrong when changing your name. Please try again later. You didn't lose any credits or diamonds.",
        );
    this.refresh();
  }
};
