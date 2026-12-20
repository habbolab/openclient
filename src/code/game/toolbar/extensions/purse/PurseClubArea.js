var PurseClubArea = class PurseClubArea extends CurrencyIndicatorBase {
  static {
    __name(this, "PurseClubArea");
  }
  static BG_COLOR_LIGHT = 4286084205;
  static BG_COLOR_DARK = 4283781966;
  static ICON_STYLE_CLUB = 13;
  static ICON_STYLE_VIP = 14;
  static ICON_ANIMATION = [
    "toolbar_hc_icon_0",
    "toolbar_hc_icon_1",
    "toolbar_hc_icon_2",
    "toolbar_hc_icon_1",
    "toolbar_hc_icon_0",
  ];
  _clubDays = -1;
  _clubMinutes = 0;
  _toolbar;
  constructor(toolbar, window) {
    super(toolbar.windowManager, toolbar.assets);
    this._toolbar = toolbar;
    this._window = window;
    this.bgColorLight = PurseClubArea.BG_COLOR_LIGHT;
    this.bgColorDark = PurseClubArea.BG_COLOR_DARK;
    this.textElementName = "days";
    this.iconAnimationSequence = PurseClubArea.ICON_ANIMATION;
    this.iconAnimationDelay = 50;
    this.amountZeroText = toolbar.localization?.getLocalization("purse.clubdays.zero.amount.text", "Get") ?? "Get";
    this.onClubChanged(new HabboInventoryHabboClubEvent());
  }
  dispose() {
    this._toolbar = null;
    super.dispose();
  }
  onClubChanged(inventoryHabboClubEvent = null) {
    if (this._toolbar?.inventory == null) return;
    let clubDays = this._toolbar.inventory.clubPeriods * 31 + this._toolbar.inventory.clubDays;
    let clubMinutesUntilExpiration = this._toolbar.inventory.clubMinutesUntilExpiration;
    if (this._clubDays !== -1 && this._toolbar.inventory.clubLevel !== HabboClubLevelEnum.NO_CLUB) {
      this.setAmount(clubDays, clubMinutesUntilExpiration);
      let childByName = this._window?.findChildByName("hc_join_button");
      if (childByName != null && Motions.getMotionByTarget(childByName) == null) {
        Motions.runMotion(new DropBounce(childByName, 900, 16));
      }
    }
    switch (
      ((this._clubDays = clubDays), (this._clubMinutes = clubMinutesUntilExpiration), this._toolbar.inventory.clubLevel)
    ) {
      case HabboClubLevelEnum.NO_CLUB:
        this.setClubIcon(PurseClubArea.ICON_STYLE_VIP);
        this.setText(this.amountZeroText ?? "Get");
        break;
      case HabboClubLevelEnum.CLUB:
        this.setClubIcon(PurseClubArea.ICON_STYLE_CLUB);
        break;
      case HabboClubLevelEnum.VIP:
        this.setClubIcon(PurseClubArea.ICON_STYLE_VIP);
        break;
    }
  }
  setAmount(days, minutesUntilExpiration = -1) {
    if (days < 1) {
      let childByName = this._window?.findChildByName("days") ?? null;
      let childByName2 = this._window?.findChildByName("join") ?? null;
      if (childByName != null) {
        childByName.visible = false;
      }
      if (childByName2 != null) {
        childByName2.visible = true;
      }
      this.textElementName = "join";
      this.setText(this.amountZeroText ?? "Get");
    } else {
      let childByName = this._window?.findChildByName("days") ?? null;
      let childByName2 = this._window?.findChildByName("join") ?? null;
      if (childByName != null) {
        childByName.visible = true;
      }
      if (childByName2 != null) {
        childByName2.visible = false;
      }
      this.textElementName = "days";
      if (this._toolbar?.localization != null) {
        if (minutesUntilExpiration !== -1 && minutesUntilExpiration < 1440) {
          this.setText(FriendlyTime.getShortFriendlyTime(this._toolbar.localization, minutesUntilExpiration * 60));
        } else {
          this.setText(FriendlyTime.getShortFriendlyTime(this._toolbar.localization, days * 86400));
        }
      }
    }
  }
  setClubIcon(iconStyle) {
    let childByName = this._window?.findChildByName("club_icon");
    if (childByName != null) {
      childByName.style = iconStyle;
      childByName.invalidate();
    }
  }
};
