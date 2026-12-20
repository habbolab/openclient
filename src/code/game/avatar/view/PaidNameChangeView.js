var PaidNameChangeView = class {
  constructor(manager, communication) {
    this._manager = manager;
    this._communication = communication;
    this._events = [
      new PaidNameChangeOfferMessageEvent((r) => {
        if (r instanceof PaidNameChangeOfferMessageEvent) {
          this._offer = r.offer;
          this.refresh();
        }
      }),
      new UserNameReservationsMessageEvent((r) => {
        if (r instanceof UserNameReservationsMessageEvent) {
          this._reservations = r.reservations;
          if (this._state.kind === "releasing") {
            this._state = { kind: "idle" };
          }
          this._reservedNamesList?.render(this._reservations);
          this.refresh();
        }
      }),
      new UserRightsMessageEvent(() => queueMicrotask(this.onNameChangePurseUpdate)),
      new CheckUserNameResultMessageEvent((r) => {
        if (r instanceof CheckUserNameResultMessageEvent) {
          this.onNameChangeCheckResult(r);
        }
      }),
      new PurchaseNameChangeResultMessageEvent((r) => {
        if (r instanceof PurchaseNameChangeResultMessageEvent && this._state.kind === "purchasing") {
          this.onPurchaseNameChangeResult(r);
        }
      }),
    ];
    for (let r of this._events) this._communication.addHabboConnectionMessageEvent(r);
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
    let t = this._manager.windowManager.buildFromXML(assetByName.content);
    if (t == null) return;
    this._window = t;
    this._manager.catalog?.events.addEventListener?.(
      PurseUpdateEvent.CATALOG_PURSE_UPDATE,
      this.onNameChangePurseUpdate,
    );
    this._input = t.findChildByName("new_name");
    let childByName = t.findChildByName("reservations");
    if (WindowTypeGuards.isWindowContainer(childByName)) {
      this._reservedNamesList = new ReservedNamesListView(
        childByName,
        this.localize("avatareditor.name.release", "Release name"),
      );
    }
    if (this._input != null) {
      this._input.maxChars = this.nameLength("max", 15);
    }
    t.procedure = this.onWindowEvent;
    t.caption = this.localize("tutorial.name_change.title.main", "Change your name");
    this._preview = new NameChangePreview(this._manager, t);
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
    let childByName2 = t.findChildByName("name_rules");
    let childByName3 = t.findChildByName("name_field");
    let o = t.findChildByName("name_length");
    if (childByName2 && childByName3 && o) {
      childByName2.immediateClickMode = false;
      childByName2.x = childByName3.right - childByName2.width;
      o.width = Math.max(0, childByName2.x - o.x - 6);
    }
    this.setCaption("close_requirements", this.localize("generic.close", "Close"));
    this.setCaption("manage_reserved", this.localize("avatareditor.name.reserved_names", "Reserved names"));
    this.setCaption("show_reserved", this.localize("avatareditor.name.reserved_names", "Reserved names"));
    this._rulesTip = t.findChildByName("rules_tip");
    if (this._rulesTip) {
      t.desktop.addChild(this._rulesTip);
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
    t.center();
    t.activate();
  }
  dispose() {
    this.close();
    for (let e of this._events) this._communication.removeHabboConnectionMessageEvent(e);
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
  nameLength(e, t) {
    return this._manager.getInteger(`register.name.${e}_length`, t);
  }
  localize(e, t, ...r) {
    let localization = this._manager.localization;
    if (!localization?.hasLocalization(e)) return t;
    let localizationWithParams = localization.getLocalizationWithParams(e, t, ...r);
    return localizationWithParams && localizationWithParams !== e && localizationWithParams !== `\${${e}}`
      ? localizationWithParams
      : t;
  }
  showInstructions() {
    let e = this.nameLength("min", 3);
    let t = this.nameLength("max", 15);
    this.setCaption("new_name_label", this.localize("avatareditor.name.new_habbo_name", "New Habbo name"));
    this.setCaption("about_title", this.localize("avatareditor.name.rules", "Name rules"));
    let r =
      e === 3 && t === 15
        ? this.localize("profile.namechange.description03", "3-15 characters")
        : this.localize(
            "login.create_avatar.choose_name.character_count",
            `${e}-${t} characters.`,
            "minLength",
            String(e),
            "maxLength",
            String(t),
          );
    this.setCaption("name_length", r);
    let property = this._manager.getProperty("register.allowed.characters") || "_-=?!@:.";
    let s =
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
    let o = this.localize(
      "avatareditor.name.reservations_help",
      "Your old name stays reserved for you. Releasing it lets another Habbo use it.",
    );
    this.setCaption(
      "reserved_help",
      this.localize("avatareditor.name.release_help", "Releasing a name lets another Habbo use it."),
    );
    let d = [r, s].join(`
`);
    let c = [
      this.localize("avatareditor.name.cooldown", "You can change again in 30 days."),
      this.localize("profile.namechange.description05", "Your friends will see your new name right away."),
      o,
    ].join(`
`);
    this.setCaption(
      "about_text",
      d +
        `

` +
        c,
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
    let r = requirements.blockingReason != null;
    if (r) {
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
    let a = this._state.kind !== "idle" && this._state.kind !== "checked";
    let s = !a && !r;
    let o = s && this._state.kind === "checked";
    let childByName = window.findChildByName("available_icon");
    if (childByName != null) {
      childByName.visible = o;
    }
    this.setEnabled("new_name", s);
    this.setEnabled("check_name", s && !o && this.enteredName.length >= this.nameLength("min", 3));
    this.setEnabled("purchase_name", o);
    this._reservedNamesList?.updateReservedCount(this._offer?.reservationLimit ?? 0, !a);
    this.setVisible("check_name", !o);
    this.setVisible("purchase_name", o);
    let creditsPrice = this.creditsPrice;
    let currencyPrice = this.currencyPrice;
    this.setVisible("credit_icon", !!creditsPrice);
    this.setVisible("credits", !!creditsPrice || !currencyPrice);
    this.setVisible("plus", !!creditsPrice && !!currencyPrice);
    this.setVisible("currency_icon", !!currencyPrice && this._offer?.nameChangeActivityPointType === 5);
    this.setVisible("currency", !!currencyPrice);
    this.setCaption("credits", creditsPrice || (currencyPrice ? "" : this.price));
    this.setCaption("currency", currencyPrice);
    let l = requirements.blockingReason === "loading";
    this.setCaption(
      "name_status",
      l
        ? this.localize("avatareditor.name.checking_requirements", "Checking requirements\u2026")
        : this._message || this.localize("avatareditor.name.cooldown", "You can change again in 30 days."),
    );
    let childByName2 = window.findChildByName("name_form");
    let childByName3 = window.findChildByName("requirements");
    let u = window.findChildByName("costs");
    if (!(
      !WindowTypeGuards.isWindowContainer(childByName2) ||
      !WindowTypeGuards.isWindowContainer(childByName3) ||
      !u
    )) {
      childByName3.visible = r && !l && !this._showingReservations;
      childByName2.visible = !childByName3.visible && !this._showingReservations;
      this.setVisible("preview", !this._showingReservations);
      this.setVisible("reservations", this._showingReservations);
      window.width = childByName3.visible ? 500 : 480;
      if (childByName3.visible) {
        requirements.render(childByName3, u, this.price, this.localize.bind(this));
        window.height = 46 + childByName3.height;
      } else {
        if (childByName2.visible) {
          if (u.parent !== childByName2) {
            childByName2.addChild(u);
          }
          u.x = 184;
          u.y = 129;
          this.updateNameStatusLayout();
        } else {
          window.height = 50 + (this._reservedNamesList?.height ?? 220);
        }
      }
      if (this._preview) {
        this._preview.name = r ? "" : this.enteredName;
        this._preview.update();
      }
    }
  }
  updateNameStatusLayout() {
    let window = this._window;
    let childByName = window?.findChildByName("name_status");
    if (!window || !WindowTypeGuards.isTextWindow(childByName)) return;
    let r = Math.max(0, Math.ceil(childByName.textHeight) + 6 - 31);
    childByName.height = 31 + r;
    let childByName2 = window.findChildByName("name_form");
    if (childByName2) {
      childByName2.height = 224 + r;
    }
    for (let [s, o] of [
      ["footer_rule", 191],
      ["show_reserved", 201],
      ["check_name", 197],
      ["purchase_name", 197],
    ]) {
      let childByName = window.findChildByName(s);
      if (childByName) {
        childByName.y = o + r;
      }
    }
    window.height = 270 + r;
  }
  setVisible(e, t) {
    let childByName = this._window?.findChildByName(e);
    if (childByName) {
      childByName.visible = t;
    }
  }
  toggleRulesTip(e) {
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
    e.getGlobalRectangle(flashRectangle);
    let desktop = e.desktop;
    let d = 5;
    let c = desktop.height - flashRectangle.bottom - 2 * d;
    let f = flashRectangle.top - 2 * d;
    let l = childByName.y + childByName2.height + 20;
    let b = l <= c || c >= f;
    rulesTip.height = Math.min(l, Math.max(60, b ? c : f));
    childByName.height = rulesTip.height - childByName.y - 20;
    rulesTip.x = Math.max(d, Math.min(flashRectangle.right - rulesTip.width, desktop.width - rulesTip.width - d));
    rulesTip.y = b ? flashRectangle.bottom + d : flashRectangle.top - rulesTip.height - d;
    rulesTip.direction = b ? "up" : "down";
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
  onNameChangeStageMouseDown = __name((e) => {
    if (!(e instanceof FlashMouseEvent)) return;
    let flashPoint = new FlashPoint(e.stageX, e.stageY);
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
  showPanel(e) {
    this.hideRulesTip();
    this._showingReservations = e === "reservations";
    this.refresh();
  }
  get enteredName() {
    return this._input?.text.trim() ?? "";
  }
  setCaption(e, t) {
    let childByName = this._window?.findChildByName(e);
    if (childByName != null) {
      childByName.caption = t;
    }
  }
  setEnabled(e, t) {
    let childByName = this._window?.findChildByName(e);
    if (t) {
      childByName?.enable();
    } else {
      childByName?.disable();
    }
  }
  onWindowEvent = __name((e, t) => {
    if (!(e instanceof WindowEvent) || t == null) return;
    let r = t;
    if (r === this._window && e.type === WindowEvent.WINDOW_EVENT_RELOCATED) {
      this.hideRulesTip();
    }
    if (e.type === WindowEvent.WINDOW_EVENT_CHANGE && r.name === "new_name") {
      if (this._state.kind === "checked") {
        this._state = { kind: "idle" };
      }
      this._message = "";
      this.refresh();
      return;
    }
    if (e.type === WindowMouseEvent.CLICK)
      switch (r.name) {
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
          this.toggleRulesTip(r);
          break;
        case "manage_reserved":
        case "show_reserved":
          this.showPanel("reservations");
          break;
        case "back_reservations":
          this.showPanel("name_form");
          break;
        case "free_name":
          this.freeReservedName(r.id);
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
    let a = this._reservations?.some((c) => c.reservedName === name);
    let s =
      name.toLowerCase() === this._manager.sessionData?.userName.toLowerCase() &&
      name !== this._manager.sessionData?.userName;
    let o =
      parser.resultCode === CheckUserNameResultMessageEvent.ERROR_NAME_IN_USE ||
      parser.resultCode === CheckUserNameResultMessageEvent.ERROR_NAME_NOT_VALID;
    let d = parser.resultCode === CheckUserNameResultMessageEvent.NAME_OK || (o && (a || s));
    if (d && this._input != null) {
      this._input.text = name;
    }
    this._state = d && this._window != null ? { kind: "checked", name } : { kind: "idle" };
    this._message = d
      ? this.localize("help.tutorial.name.available", `Habbo name ${name} is free, so you can get it.`, "name", name)
      : this.getNameCheckErrorMessage(parser.resultCode);
    this.refresh();
  }
  getNameCheckErrorMessage(e) {
    switch (e) {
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
    let r = [
      this.localize("profile.namechange.beforepurchase01", "Are you sure you want to change your name?"),
      `${this.localize("profile.namechange.beforepurchase02", "Your new name will be:")} ${name}`,
      `${this.localize("catalog.purchase.confirmation.dialog.cost", "Price:")} ${price}`,
    ].join(`
`);
    this.confirm(r, () => {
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
  freeReservedName(e) {
    if (!["idle", "checked"].includes(this._state.kind)) return;
    let t = this._reservations?.find((a) => a.reservedNameId === e);
    if (t == null) return;
    let r = [
      this.localize(
        "profile.notification.freeupname",
        "Are you sure you want to free up this name for other Habbos to use?",
      ),
      t.reservedName,
    ].join(`
`);
    this.confirm(r, () => {
      if (!(!this._reservations?.includes(t) || this._communication.connection == null)) {
        this._state = { kind: "releasing" };
        this._message = "";
        this.refresh();
        this._communication.connection.send(new ReleaseNameReservationMessageComposer(t.reservedNameId));
      }
    });
  }
  confirm(e, t) {
    if (this._confirm == null) {
      this._confirm = this._manager.windowManager.confirmWithModal(
        this.localize("tutorial.name_change.title.main", "Change your name"),
        e,
        HabboAlertDialogFlag.BUTTON_OK |
          HabboAlertDialogFlag.BUTTON_CANCEL |
          HabboAlertDialogFlag.TEXT_TITLE |
          HabboAlertDialogFlag.TEXT_SUMMARY,
        (r, a) => {
          if (a instanceof WindowEvent) {
            r.dispose();
            this._confirm = null;
            if (a.type === WindowEvent.WINDOW_EVENT_OK) {
              t();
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
    let t = event.result === PaidNameChangeResult.NAME_IN_USE || event.result === PaidNameChangeResult.NAME_RESERVED;
    this._message = t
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
