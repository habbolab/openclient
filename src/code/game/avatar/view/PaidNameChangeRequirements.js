var paidNameChangeRequirementKeys = ["cooldown", "club", "funds", "slots"];
var PaidNameChangeRequirements = class {
  constructor(e, t, r, a) {
    this._offer = e;
    this._reservationCount = t;
    let s = e;
    this._requirementsMet = {
      cooldown: s != null && s.daysLeft <= 0,
      club: HabboClubLevelEnum.HasClub(r),
      funds:
        s != null &&
        (s.credits <= 0 || (a != null && a.credits >= s.credits)) &&
        (s.currency <= 0 || (a != null && a.getActivityPointsForType(s.nameChangeActivityPointType) >= s.currency)),
      slots: s != null && (s.reservationLimit <= 0 || (t != null && t < s.reservationLimit)),
    };
    if (s) {
      if (s.isNameChangeBanned) {
        this.blockingReason = "banned";
      } else {
        if ((t == null && s.reservationLimit > 0) || (a == null && (s.credits > 0 || s.currency > 0))) {
          this.blockingReason = "loading";
        } else {
          this.blockingReason = paidNameChangeRequirementKeys.find((o) => !this._requirementsMet[o]);
        }
      }
    } else {
      this.blockingReason = "unavailable";
    }
  }
  static {
    __name(this, "PaidNameChangeRequirements");
  }
  _requirementsMet;
  blockingReason;
  daysLeft(e) {
    let t = this._offer?.daysLeft ?? 0;
    return t === 1
      ? e("avatareditor.name.one_day_left", "1 day left")
      : e("avatareditor.name.days_left", `${t} days left`, "days", String(t));
  }
  notice(e, t, r) {
    switch (e) {
      case "cooldown": {
        let a = this._offer?.daysLeft ?? 0;
        let s = t(
          "profile.requirements.requirement02",
          "Wait 30 days after creating your avatar or changing your name.",
        ).replace(/\[x\]/gi, String(a));
        return [this.daysLeft(t), s];
      }
      case "club":
        return [
          t("avatareditor.name.club_required", "Habbo Club required"),
          t("avatareditor.name.join_club", "You need an active Habbo Club membership to change your name."),
        ];
      case "funds":
        return [
          t("avatareditor.name.insufficient_balance", "Insufficient balance"),
          t("avatareditor.name.required_price", `Changing your name costs ${r}.`, "price", r),
        ];
      case "slots":
        return [
          t("avatareditor.name.slots_full", "Reserved names full"),
          t("avatareditor.name.reserved_limit", "Release a reserved name before changing your username."),
        ];
      case "banned":
        return [
          t("avatareditor.name.change_restricted", "Name change restricted"),
          t("profile.namechange.notification.banned", "You are banned from changing your name."),
        ];
      case "unavailable":
        return [
          t("avatareditor.name.change_unavailable", "Name change unavailable"),
          t("avatareditor.name.unavailable", "Username changes are unavailable."),
        ];
    }
  }
  render(e, t, r, a) {
    let s = this.blockingReason;
    if (!s || s === "loading") return;
    let o = __name((E) => {
      let R = e.findChildByName(E);
      if (!R) throw new Error(`Missing name change requirements control: ${E}`);
      return R;
    }, "find");
    let [d, c] = this.notice(s, a, r);
    let f = o("requirements_title");
    f.caption = a("avatareditor.name.requirements", "Name change requirements");
    let l = o("requirement_notice");
    l.y = Math.max(37, f.y + this.textHeight(f) + 6);
    let b = o("notice_icon");
    let _ = s !== "unavailable" && s !== "banned";
    if (WindowTypeGuards.isStaticBitmapWrapperWindow(b)) {
      b.assetUri = _ ? "common_check_mark_grey" : "inventory_trading_trading_locked_icon";
    }
    let u = o("notice_title");
    u.caption = d;
    let p = o("notice_detail");
    p.y = Math.max(23, u.y + this.textHeight(u));
    p.caption = c;
    l.height = Math.max(62, p.y + this.textHeight(p) + 5);
    let m = l.bottom + 10;
    let v = this._offer?.reservationLimit ?? 0;
    for (let E of paidNameChangeRequirementKeys) {
      let R = o(`requirement_${E}`);
      if (
        !WindowTypeGuards.isWindowContainer(R) ||
        ((R.visible = _ && s !== E && (E !== "slots" || v > 0)), !R.visible)
      )
        continue;
      R.y = m;
      let k = R.findChildByName("mark");
      if (WindowTypeGuards.isStaticBitmapWrapperWindow(k)) {
        k.assetUri = this._requirementsMet[E] ? "common_check_mark" : "common_check_mark_grey";
      }
      let S = R.findChildByName("label");
      if (S)
        switch (E) {
          case "club":
            S.caption = a("profile.requirements.requirement01", "Active Habbo Club membership");
            break;
          case "cooldown":
            S.caption = a("avatareditor.name.wait_complete", "30-day waiting period complete");
            break;
          case "slots":
            S.caption = a(
              "avatareditor.name.slots_used",
              `${this._reservationCount} of ${v} reserved name slots used`,
              "count",
              String(this._reservationCount),
              "limit",
              String(v),
            );
            break;
        }
      if (E === "funds") {
        if (t.parent !== R) {
          R.addChild(t);
        }
        t.x = 28;
        t.y = 1;
      }
      R.height = Math.max(24, S ? this.textHeight(S) + 1 : t.height + 1);
      m = R.bottom + 4;
    }
    let w = o("requirements_divider");
    w.y = Math.max(191, m - 2);
    let I = o("manage_reserved");
    I.visible = (this._reservationCount ?? 0) > 0;
    I.y = w.y + 10;
    let C = o("close_requirements");
    C.y = w.y + 6;
    e.height = C.bottom + 2;
  }
  textHeight(e) {
    if (WindowTypeGuards.isTextWindow(e)) {
      e.height = Math.ceil(e.textHeight) + 4;
    }
    return e.height;
  }
};
