var SanctionInfo = class {
  constructor(habboHelp) {
    this._habboHelp = habboHelp;
  }
  static {
    __name(this, "SanctionInfo");
  }
  _disposed = false;
  _window = null;
  dispose() {
    if (!this._disposed) {
      this._window?.dispose();
      this._window = null;
      this._disposed = true;
    }
  }
  get disposed() {
    return this._disposed;
  }
  openWindow(mySanctionStatusMessageEvent) {
    this.dispose();
    this._disposed = false;
    this._window = this._habboHelp?.getXmlWindow("sanction_info");
    if (this._window == null) return;
    this._window.center();
    this._window.procedure = this.windowEventHandler;
    let t = ClassUtils.getParserAs(mySanctionStatusMessageEvent, MySanctionStatusMessageParser);
    if (t == null) return;
    let childByName = this._window.findChildByName("main_contents_list");
    let childByName2 = this._window.findChildByName("sanction_info");
    let childByName3 = this._window.findChildByName("divider");
    if (childByName == null || childByName2 == null) return;
    let o = this.buildSanctionDescriptions(t?.sanctions ?? null);
    childByName.removeListItems();
    if (o.length === 0) {
      let d = childByName2.clone();
      d.text = this.localize("settings.help.sanction_information.description");
      d.height = d.textHeight + 10;
      childByName.addListItem(d);
    } else
      for (let i = 0; i < o.length; i += 1) {
        let c = childByName2.clone();
        let f = o[i];
        if (i > 0) {
          f = `
${f}
`;
        }
        if (i < o.length - 1) {
          f += `
`;
        }
        c.text = f;
        c.height = c.textHeight + 10;
        childByName.addListItem(c);
        if (i < o.length - 1 && childByName3 != null) {
          childByName.addListItem(childByName3.clone());
        }
      }
    childByName.arrangeListItems();
  }
  buildSanctionDescriptions(e) {
    let t = [];
    if (e == null || e.length === 0) return t;
    for (let r of e) {
      let sanctionDescription = r?.sanctionDescription ?? "";
      if (StringUtil.isEmpty(sanctionDescription)) continue;
      let s = [sanctionDescription];
      if (r.isGradualSanction) {
        this.appendGradualSanctionDetails(s, r);
      }
      t.push(
        s.join(`
`),
      );
    }
    return t;
  }
  appendGradualSanctionDetails(e, sanctionDTO) {
    let r = sanctionDTO.probationHoursLeft > 0;
    let name = sanctionDTO.nextSanction?.name ?? "";
    if (!(!r && StringUtil.isEmpty(name))) {
      e.push("");
      e.push(this.localize("help.sanction.probation.reminder"));
      if (r) {
        e.push(
          `${this.localize("help.sanction.probation.days.left")} ${Math.ceil(sanctionDTO.probationHoursLeft / 24)}`,
        );
      }
      if (!StringUtil.isEmpty(name)) {
        e.push("");
        e.push(this.getNextSanctionDescription(sanctionDTO.nextSanction));
        e.push("");
      }
    }
  }
  getNextSanctionDescription(sanctionType) {
    if (sanctionType == null || StringUtil.isEmpty(sanctionType.name)) return "";
    switch (sanctionType.name) {
      case "ALERT":
        return this.localize("help.sanction.next.alert");
      case "MUTE":
        return (
          this._habboHelp?.localization?.registerParameter(
            "help.sanction.next.mute",
            "hours",
            sanctionType.sanctionLengthHours.toString(),
          ) ?? ""
        );
      case "BAN_PERMANENT":
        return this.localize("help.sanction.next.permban");
      default:
        return sanctionType.sanctionLengthHours > 24
          ? (this._habboHelp?.localization?.registerParameter(
              "help.sanction.next.ban.days",
              "days",
              Math.trunc(sanctionType.sanctionLengthHours / 24).toString(),
            ) ?? "")
          : (this._habboHelp?.localization?.registerParameter(
              "help.sanction.next.ban",
              "hours",
              sanctionType.sanctionLengthHours.toString(),
            ) ?? "");
    }
  }
  localize(e, t) {
    return this._habboHelp?.localization?.getLocalization(e, t ?? e) ?? t ?? e;
  }
  windowEventHandler = __name((e, t) => {
    if (!(this._disposed || this._window == null || e.type !== WindowMouseEvent.CLICK || t == null))
      switch (t.name) {
        case "faq_link":
          this._habboHelp?.openCfhFaq();
          break;
        case "header_button_close":
        case "ok_button":
          this.dispose();
          break;
      }
  }, "windowEventHandler");
};
