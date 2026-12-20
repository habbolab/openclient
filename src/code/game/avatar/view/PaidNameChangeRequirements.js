var paidNameChangeRequirementKeys = ["cooldown", "club", "funds", "slots"];
var PaidNameChangeRequirements = class {
  constructor(offer, reservationCount, clubLevel, purse) {
    this._offer = offer;
    this._reservationCount = reservationCount;
    let currentOffer = offer;
    this._requirementsMet = {
      cooldown: currentOffer != null && currentOffer.daysLeft <= 0,
      club: HabboClubLevelEnum.HasClub(clubLevel),
      funds:
        currentOffer != null &&
        (currentOffer.credits <= 0 || (purse != null && purse.credits >= currentOffer.credits)) &&
        (currentOffer.currency <= 0 ||
          (purse != null &&
            purse.getActivityPointsForType(currentOffer.nameChangeActivityPointType) >= currentOffer.currency)),
      slots:
        currentOffer != null &&
        (currentOffer.reservationLimit <= 0 ||
          (reservationCount != null && reservationCount < currentOffer.reservationLimit)),
    };
    if (currentOffer) {
      if (currentOffer.isNameChangeBanned) {
        this.blockingReason = "banned";
      } else {
        if (
          (reservationCount == null && currentOffer.reservationLimit > 0) ||
          (purse == null && (currentOffer.credits > 0 || currentOffer.currency > 0))
        ) {
          this.blockingReason = "loading";
        } else {
          this.blockingReason = paidNameChangeRequirementKeys.find(
            (requirementKey) => !this._requirementsMet[requirementKey],
          );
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
  daysLeft(localize) {
    let daysLeft = this._offer?.daysLeft ?? 0;
    return daysLeft === 1
      ? localize("avatareditor.name.one_day_left", "1 day left")
      : localize("avatareditor.name.days_left", `${daysLeft} days left`, "days", String(daysLeft));
  }
  notice(reason, localize, price) {
    switch (reason) {
      case "cooldown": {
        let daysLeft = this._offer?.daysLeft ?? 0;
        let cooldownText = localize(
          "profile.requirements.requirement02",
          "Wait 30 days after creating your avatar or changing your name.",
        ).replace(/\[x\]/gi, String(daysLeft));
        return [this.daysLeft(localize), cooldownText];
      }
      case "club":
        return [
          localize("avatareditor.name.club_required", "Habbo Club required"),
          localize("avatareditor.name.join_club", "You need an active Habbo Club membership to change your name."),
        ];
      case "funds":
        return [
          localize("avatareditor.name.insufficient_balance", "Insufficient balance"),
          localize("avatareditor.name.required_price", `Changing your name costs ${price}.`, "price", price),
        ];
      case "slots":
        return [
          localize("avatareditor.name.slots_full", "Reserved names full"),
          localize("avatareditor.name.reserved_limit", "Release a reserved name before changing your username."),
        ];
      case "banned":
        return [
          localize("avatareditor.name.change_restricted", "Name change restricted"),
          localize("profile.namechange.notification.banned", "You are banned from changing your name."),
        ];
      case "unavailable":
        return [
          localize("avatareditor.name.change_unavailable", "Name change unavailable"),
          localize("avatareditor.name.unavailable", "Username changes are unavailable."),
        ];
    }
  }
  render(panel, costs, price, localize) {
    let blockingReason = this.blockingReason;
    if (!blockingReason || blockingReason === "loading") return;
    let findControl = __name((controlName) => {
      let childByName = panel.findChildByName(controlName);
      if (!childByName) throw new Error(`Missing name change requirements control: ${controlName}`);
      return childByName;
    }, "find");
    let [titleText, detailText] = this.notice(blockingReason, localize, price);
    let requirementsTitle = findControl("requirements_title");
    requirementsTitle.caption = localize("avatareditor.name.requirements", "Name change requirements");
    let requirementNotice = findControl("requirement_notice");
    requirementNotice.y = Math.max(37, requirementsTitle.y + this.textHeight(requirementsTitle) + 6);
    let noticeIcon = findControl("notice_icon");
    let showsRequirements = blockingReason !== "unavailable" && blockingReason !== "banned";
    if (WindowTypeGuards.isStaticBitmapWrapperWindow(noticeIcon)) {
      noticeIcon.assetUri = showsRequirements ? "common_check_mark_grey" : "inventory_trading_trading_locked_icon";
    }
    let noticeTitle = findControl("notice_title");
    noticeTitle.caption = titleText;
    let noticeDetail = findControl("notice_detail");
    noticeDetail.y = Math.max(23, noticeTitle.y + this.textHeight(noticeTitle));
    noticeDetail.caption = detailText;
    requirementNotice.height = Math.max(62, noticeDetail.y + this.textHeight(noticeDetail) + 5);
    let nextY = requirementNotice.bottom + 10;
    let reservationLimit = this._offer?.reservationLimit ?? 0;
    for (let requirementKey of paidNameChangeRequirementKeys) {
      let requirementRow = findControl(`requirement_${requirementKey}`);
      if (
        !WindowTypeGuards.isWindowContainer(requirementRow) ||
        ((requirementRow.visible =
          showsRequirements &&
          blockingReason !== requirementKey &&
          (requirementKey !== "slots" || reservationLimit > 0)),
        !requirementRow.visible)
      )
        continue;
      requirementRow.y = nextY;
      let childByName = requirementRow.findChildByName("mark");
      if (WindowTypeGuards.isStaticBitmapWrapperWindow(childByName)) {
        childByName.assetUri = this._requirementsMet[requirementKey] ? "common_check_mark" : "common_check_mark_grey";
      }
      let childByName2 = requirementRow.findChildByName("label");
      if (childByName2)
        switch (requirementKey) {
          case "club":
            childByName2.caption = localize("profile.requirements.requirement01", "Active Habbo Club membership");
            break;
          case "cooldown":
            childByName2.caption = localize("avatareditor.name.wait_complete", "30-day waiting period complete");
            break;
          case "slots":
            childByName2.caption = localize(
              "avatareditor.name.slots_used",
              `${this._reservationCount} of ${reservationLimit} reserved name slots used`,
              "count",
              String(this._reservationCount),
              "limit",
              String(reservationLimit),
            );
            break;
        }
      if (requirementKey === "funds") {
        if (costs.parent !== requirementRow) {
          requirementRow.addChild(costs);
        }
        costs.x = 28;
        costs.y = 1;
      }
      requirementRow.height = Math.max(24, childByName2 ? this.textHeight(childByName2) + 1 : costs.height + 1);
      nextY = requirementRow.bottom + 4;
    }
    let divider = findControl("requirements_divider");
    divider.y = Math.max(191, nextY - 2);
    let manageReserved = findControl("manage_reserved");
    manageReserved.visible = (this._reservationCount ?? 0) > 0;
    manageReserved.y = divider.y + 10;
    let closeButton = findControl("close_requirements");
    closeButton.y = divider.y + 6;
    panel.height = closeButton.bottom + 2;
  }
  textHeight(control) {
    if (WindowTypeGuards.isTextWindow(control)) {
      control.height = Math.ceil(control.textHeight) + 4;
    }
    return control.height;
  }
};
