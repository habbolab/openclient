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
    let parser = ClassUtils.getParserAs(mySanctionStatusMessageEvent, MySanctionStatusMessageParser);
    if (parser == null) return;
    let mainContentsList = this._window.findChildByName("main_contents_list");
    let sanctionInfo = this._window.findChildByName("sanction_info");
    let divider = this._window.findChildByName("divider");
    if (mainContentsList == null || sanctionInfo == null) return;
    let descriptions = this.buildSanctionDescriptions(parser?.sanctions ?? null);
    mainContentsList.removeListItems();
    if (descriptions.length === 0) {
      let emptyItem = sanctionInfo.clone();
      emptyItem.text = this.localize("settings.help.sanction_information.description");
      emptyItem.height = emptyItem.textHeight + 10;
      mainContentsList.addListItem(emptyItem);
    } else
      for (let i = 0; i < descriptions.length; i += 1) {
        let listItem = sanctionInfo.clone();
        let description = descriptions[i];
        if (i > 0) {
          description = `
${description}
`;
        }
        if (i < descriptions.length - 1) {
          description += `
`;
        }
        listItem.text = description;
        listItem.height = listItem.textHeight + 10;
        mainContentsList.addListItem(listItem);
        if (i < descriptions.length - 1 && divider != null) {
          mainContentsList.addListItem(divider.clone());
        }
      }
    mainContentsList.arrangeListItems();
  }
  buildSanctionDescriptions(sanctions) {
    let descriptions = [];
    if (sanctions == null || sanctions.length === 0) return descriptions;
    for (let sanction of sanctions) {
      let sanctionDescription = sanction?.sanctionDescription ?? "";
      if (StringUtil.isEmpty(sanctionDescription)) continue;
      let lines = [sanctionDescription];
      if (sanction.isGradualSanction) {
        this.appendGradualSanctionDetails(lines, sanction);
      }
      descriptions.push(
        lines.join(`
`),
      );
    }
    return descriptions;
  }
  appendGradualSanctionDetails(lines, sanctionDTO) {
    let onProbation = sanctionDTO.probationHoursLeft > 0;
    let name = sanctionDTO.nextSanction?.name ?? "";
    if (!(!onProbation && StringUtil.isEmpty(name))) {
      lines.push("");
      lines.push(this.localize("help.sanction.probation.reminder"));
      if (onProbation) {
        lines.push(
          `${this.localize("help.sanction.probation.days.left")} ${Math.ceil(sanctionDTO.probationHoursLeft / 24)}`,
        );
      }
      if (!StringUtil.isEmpty(name)) {
        lines.push("");
        lines.push(this.getNextSanctionDescription(sanctionDTO.nextSanction));
        lines.push("");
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
  localize(key, defaultValue) {
    return this._habboHelp?.localization?.getLocalization(key, defaultValue ?? key) ?? defaultValue ?? key;
  }
  windowEventHandler = __name((event, target) => {
    if (!(this._disposed || this._window == null || event.type !== WindowMouseEvent.CLICK || target == null))
      switch (target.name) {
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
