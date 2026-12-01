var SanctionInfo = class {
  constructor(e) {
    this._habboHelp = e;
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
  openWindow(e) {
    this.dispose();
    this._disposed = false;
    this._window = this._habboHelp?.getXmlWindow("sanction_info");
    if (this._window == null) return;
    this._window.center();
    this._window.procedure = this.windowEventHandler;
    let t = ClassUtils.getParserAs(e, MySanctionStatusMessageParser);
    if (t == null) return;
    let r = this._window.findChildByName("main_contents_list");
    let a = this._window.findChildByName("sanction_info");
    let s = this._window.findChildByName("divider");
    if (r == null || a == null) return;
    let o = this.buildSanctionDescriptions(t?.sanctions ?? null);
    r.removeListItems();
    if (o.length === 0) {
      let d = a.clone();
      d.text = this.localize("settings.help.sanction_information.description");
      d.height = d.textHeight + 10;
      r.addListItem(d);
    } else
      for (let d = 0; d < o.length; d += 1) {
        let c = a.clone();
        let f = o[d];
        if (d > 0) {
          f = `
${f}
`;
        }
        if (d < o.length - 1) {
          f += `
`;
        }
        c.text = f;
        c.height = c.textHeight + 10;
        r.addListItem(c);
        if (d < o.length - 1 && s != null) {
          r.addListItem(s.clone());
        }
      }
    r.arrangeListItems();
  }
  buildSanctionDescriptions(e) {
    let t = [];
    if (e == null || e.length === 0) return t;
    for (let r of e) {
      let a = r?.sanctionDescription ?? "";
      if (StringUtil.isEmpty(a)) continue;
      let s = [a];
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
  appendGradualSanctionDetails(e, t) {
    let r = t.probationHoursLeft > 0;
    let a = t.nextSanction?.name ?? "";
    if (!(!r && StringUtil.isEmpty(a))) {
      e.push("");
      e.push(this.localize("help.sanction.probation.reminder"));
      if (r) {
        e.push(`${this.localize("help.sanction.probation.days.left")} ${Math.ceil(t.probationHoursLeft / 24)}`);
      }
      if (!StringUtil.isEmpty(a)) {
        e.push("");
        e.push(this.getNextSanctionDescription(t.nextSanction));
        e.push("");
      }
    }
  }
  getNextSanctionDescription(e) {
    if (e == null || StringUtil.isEmpty(e.name)) return "";
    switch (e.name) {
      case "ALERT":
        return this.localize("help.sanction.next.alert");
      case "MUTE":
        return (
          this._habboHelp?.localization?.registerParameter(
            "help.sanction.next.mute",
            "hours",
            e.sanctionLengthHours.toString(),
          ) ?? ""
        );
      case "BAN_PERMANENT":
        return this.localize("help.sanction.next.permban");
      default:
        return e.sanctionLengthHours > 24
          ? (this._habboHelp?.localization?.registerParameter(
              "help.sanction.next.ban.days",
              "days",
              Math.trunc(e.sanctionLengthHours / 24).toString(),
            ) ?? "")
          : (this._habboHelp?.localization?.registerParameter(
              "help.sanction.next.ban",
              "hours",
              e.sanctionLengthHours.toString(),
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
