var GroupsOverviewListItem = class {
  static {
    __name(this, "GroupsOverviewListItem");
  }
  _window;
  _entry = null;
  _controller = null;
  constructor(template) {
    this._window = template.clone();
  }
  initialize(controller, entry) {
    this._entry = entry;
    this._controller = controller;
    this._ra95c81d45e15ff(entry);
    this.actions.visible = entry._reaf86645649809 !== 0;
    this._r87a37725906256(true);
    this._rc89e32e6426729(controller._re290057eafffdf || controller._r1e2c504e096f51(entry._reaf86645649809));
  }
  _r87a37725906256(attach) {
    let method = attach ? "addEventListener" : "removeEventListener";
    this._r8ad9824fe9b632[method](WindowMouseEvent.CLICK, this.onOpen);
    this._r465f267dcbb3a9[method](WindowMouseEvent.CLICK, this.onOpen);
    this._r20b70c9e76bb07[method](WindowMouseEvent.CLICK, this._rfc4d12ff2927d5);
    this.acceptButton[method](WindowMouseEvent.CLICK, this.onAccept);
    this._r3faeb746e119f2[method](WindowMouseEvent.CLICK, this.onReject);
  }
  _ra95c81d45e15ff(summary) {
    let entry = this._entry;
    let controller = this._controller;
    entry.name = summary.name;
    entry.description = summary.description;
    entry.badgeCode = summary.badgeCode;
    entry._r752b05f5bffb75 = summary._r752b05f5bffb75;
    entry._re057951240c6b4 = summary._re057951240c6b4;
    entry.homeRoomId = summary.homeRoomId;
    this.nameText.text = summary.name;
    this.descriptionText.text = summary.description;
    this._r8ad9824fe9b632.toolTipCaption = summary.name;
    this.badge.groupId = summary.groupId;
    this.badge.badgeId = summary.badgeCode;
    this._r752b05f5bffb75.text = controller.localization.getLocalizationWithParams(
      "groups.members",
      "",
      "count",
      String(summary._r752b05f5bffb75),
    );
    let invited = entry._reaf86645649809 !== 0;
    let re057951240c6b4 = summary._re057951240c6b4;
    this._r89c78c061f86cb.visible = invited || re057951240c6b4 !== HabboGroupSummaryData._r5c80184942f586;
    this._r86549eb40ac888.caption = this._r89c78c061f86cb.visible
      ? invited
        ? "${groups.role.invited}"
        : "${groups.role." + re057951240c6b4 + "}"
      : "";
    this._r89c78c061f86cb.color = invited
      ? 4294962643
      : re057951240c6b4 === HabboGroupSummaryData._r627d0828d380e7
        ? 4294963916
        : re057951240c6b4 === HabboGroupSummaryData._rb2edc86f174236
          ? 4293061880
          : re057951240c6b4 === HabboGroupSummaryData._rb17f201f5a26d3
            ? 4293127643
            : 4293914600;
    this._r20b70c9e76bb07.visible =
      controller._r29479b22697430 !== HabboGroupBrowser._r5d98e69577a1e4 && entry.homeRoomId > 0;
    this._r1abc04a4c65e1d.visible = controller._r29479b22697430 === HabboGroupBrowser.NEW || invited;
    this._r1abc04a4c65e1d.x = invited ? 140 : 174;
    this._r1abc04a4c65e1d.width = invited ? 198 : 160;
    this._r98e895b27459ef.fontSize = invited ? 11 : 12;
    this._r98e895b27459ef.textColor = invited ? 6448215 : 5076293;
    this._r1abc04a4c65e1d.toolTipCaption = "";
    if (controller._r29479b22697430 === HabboGroupBrowser.NEW) {
      this._r98e895b27459ef.text = controller.localization.getLocalizationWithParams(
        "groups.created",
        "",
        "date",
        entry.creationDate,
      );
    } else {
      if (invited) {
        if (entry._rb2032b854dff7d === 0) {
          this._r98e895b27459ef.caption = "${groups.invitation.by_wired}";
        } else {
          if (entry._r1a3bb10bc46251.length) {
            this._r98e895b27459ef.text = controller.localization.getLocalizationWithParams(
              "groups.invitation.by_user",
              "",
              "name",
              entry._r1a3bb10bc46251,
            );
            this._r1abc04a4c65e1d.toolTipCaption = controller.localization.getLocalizationWithParams(
              "groups.invitation.by_user.tooltip",
              "",
              "name",
              entry._r1a3bb10bc46251,
            );
          } else {
            this._r98e895b27459ef.caption = "${groups.invitation.by_user_unavailable}";
          }
        }
      }
    }
  }
  recycle() {
    this._r87a37725906256(false);
    this.badge.badgeId = "";
    this.badge.groupId = 0;
    this.badge.clearGlow();
    this._rc89e32e6426729(false);
    this._entry = null;
    this._controller = null;
  }
  onOpen = __name(() => this._controller?._rc140d12c67d3a9(this.groupId), "onOpen");
  _rfc4d12ff2927d5 = __name(() => this._controller?._r0322066bb2df91(this._entry.homeRoomId), "_rfc4d12ff2927d5");
  onAccept = __name(() => this._controller?.respond(this._reaf86645649809, true), "onAccept");
  onReject = __name(() => this._controller?.respond(this._reaf86645649809, false), "onReject");
  _rc89e32e6426729(disabled) {
    WindowUtils.disableSection(this.actions, disabled);
  }
  get _reaf86645649809() {
    return this._entry._reaf86645649809;
  }
  get groupId() {
    return this._entry.groupId;
  }
  get window() {
    return this._window;
  }
  get badge() {
    return this._window.findChildByName("group_badge").widget;
  }
  get nameText() {
    return this._window.findChildByName("group_name");
  }
  get descriptionText() {
    return this._window.findChildByName("group_description");
  }
  get _r752b05f5bffb75() {
    return this._window.findChildByName("member_count");
  }
  get _r86549eb40ac888() {
    return this._window.findChildByName("role");
  }
  get _r89c78c061f86cb() {
    return this._window.findChildByName("role_badge");
  }
  get _r98e895b27459ef() {
    return this._window.findChildByName("metadata");
  }
  get _r1abc04a4c65e1d() {
    return this._window.findChildByName("metadata_region");
  }
  get _r8ad9824fe9b632() {
    return this._window.findChildByName("open_group");
  }
  get _r465f267dcbb3a9() {
    return this._window.findChildByName("details");
  }
  get _r20b70c9e76bb07() {
    return this._window.findChildByName("home_room_link");
  }
  get actions() {
    return this._window.findChildByName("invitation_actions");
  }
  get acceptButton() {
    return this._window.findChildByName("accept");
  }
  get _r3faeb746e119f2() {
    return this._window.findChildByName("reject");
  }
};
