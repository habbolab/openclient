var PhoneNumberCollectView = class PhoneNumberCollectView {
  static {
    __name(this, "PhoneNumberCollectView");
  }
  static ALL_COUNTRY_CODES = [
    "VU",
    "EC",
    "VN",
    "VI",
    "DZ",
    "VG",
    "VE",
    "DM",
    "VC",
    "DO",
    "VA",
    "DE",
    "UZ",
    "UY",
    "DK",
    "DJ",
    "US",
    "UG",
    "UA",
    "ET",
    "ES",
    "ER",
    "EH",
    "EG",
    "EE",
    "TZ",
    "TT",
    "TW",
    "TV",
    "GD",
    "GE",
    "GF",
    "GA",
    "GB",
    "FR",
    "FO",
    "FK",
    "FJ",
    "FM",
    "FI",
    "WS",
    "GY",
    "GW",
    "GU",
    "GT",
    "GR",
    "GQ",
    "WF",
    "GP",
    "GN",
    "GM",
    "GL",
    "GI",
    "GH",
    "GG",
    "RE",
    "RO",
    "AT",
    "AS",
    "AR",
    "QA",
    "AW",
    "AU",
    "AZ",
    "BA",
    "PT",
    "AC",
    "AD",
    "PW",
    "AG",
    "AE",
    "PR",
    "PS",
    "AF",
    "AL",
    "AI",
    "AO",
    "PY",
    "AM",
    "BW",
    "TG",
    "BY",
    "TD",
    "TK",
    "BS",
    "TJ",
    "BR",
    "BT",
    "TH",
    "TO",
    "TN",
    "TM",
    "TL",
    "CA",
    "BZ",
    "TR",
    "BF",
    "SV",
    "BG",
    "BH",
    "SS",
    "BI",
    "ST",
    "SY",
    "BB",
    "SZ",
    "BD",
    "BE",
    "SX",
    "BN",
    "BO",
    "BQ",
    "BJ",
    "TC",
    "BL",
    "TA",
    "BM",
    "CZ",
    "SD",
    "CY",
    "SC",
    "CX",
    "CW",
    "SE",
    "SH",
    "CV",
    "SG",
    "CU",
    "SJ",
    "SI",
    "SL",
    "SK",
    "SN",
    "SM",
    "SO",
    "SR",
    "CI",
    "RS",
    "CG",
    "CH",
    "RU",
    "RW",
    "CF",
    "CC",
    "CD",
    "CR",
    "CO",
    "CM",
    "CN",
    "SA",
    "CK",
    "SB",
    "CL",
    "LV",
    "LU",
    "LT",
    "LY",
    "LS",
    "LR",
    "MG",
    "MH",
    "ME",
    "MF",
    "MK",
    "ML",
    "MC",
    "MD",
    "MA",
    "MV",
    "MU",
    "MX",
    "MW",
    "MZ",
    "MY",
    "MN",
    "MM",
    "MP",
    "MO",
    "MR",
    "MQ",
    "MT",
    "MS",
    "NF",
    "NG",
    "NI",
    "NL",
    "NA",
    "NC",
    "NE",
    "NZ",
    "NU",
    "NR",
    "NP",
    "NO",
    "OM",
    "PL",
    "PM",
    "PH",
    "PK",
    "PE",
    "PF",
    "PG",
    "PA",
    "HK",
    "ZA",
    "HN",
    "HR",
    "HT",
    "HU",
    "ZM",
    "ZW",
    "ID",
    "IE",
    "IL",
    "IM",
    "IN",
    "IO",
    "IQ",
    "IR",
    "YE",
    "IS",
    "IT",
    "JE",
    "YT",
    "JP",
    "JO",
    "JM",
    "KI",
    "KH",
    "KG",
    "KE",
    "KP",
    "KR",
    "KM",
    "KN",
    "KW",
    "KY",
    "KZ",
    "LA",
    "LC",
    "LB",
    "LI",
    "LK",
  ];
  static INPUT_MAX_CHARS = 30;
  _component;
  _window = null;
  _inputTextNeedsClearing = true;
  _locales = [];
  constructor(e, t) {
    this._component = e;
    this.createWindow(t);
  }
  dispose() {
    this._window?.dispose();
    this._window = null;
    this._component = null;
    this._locales = [];
  }
  handleSubmitFailure(e) {
    let t = this._window?.findChildByName("phone_number_input");
    if (t != null) {
      t.caption = "";
    }
    this._inputTextNeedsClearing = true;
    this.setInputStates(true);
  }
  createWindow(e) {
    if (
      this._window != null ||
      this._component == null ||
      ((this._window = this._component.windowManager.buildFromXML(
        this._component.assets.getAssetByName("phonenumber_collect_xml")?.content,
      )),
      this._window?.center(),
      this._window == null)
    )
      return;
    let t = this._window.findChildByName("never_link");
    let r = this._window.findChildByName("skip_link");
    let a = this._window.findChildByName("ok_button");
    let s = this._window.findChildByName("header_button_close");
    let o = this._window.findChildByName("phone_number_input");
    if (t != null) {
      t.procedure = this.onInput;
    }
    if (r != null) {
      r.procedure = this.onInput;
    }
    if (a != null) {
      a.procedure = this.onInput;
    }
    if (s != null) {
      s.procedure = this.onInput;
    }
    if (o != null) {
      o.procedure = this.onInput;
      o.maxChars = PhoneNumberCollectView.INPUT_MAX_CHARS;
    }
    let d = this._component.localizationManager.getLocalization("phone.number.collect.countries") ?? "{}";
    let c = new JSONDecoder(d, false).getValue();
    let f = PhoneNumberCollectView.ALL_COUNTRY_CODES.concat();
    this._locales = [];
    for (let b of f) {
      let _ = c[b];
      if (_ != null && _.length > 0) {
        this._locales.push({ code: b, name: _ });
      }
    }
    this._locales.sort((b, _) => b.name.localeCompare(_.name));
    for (let b = e.length - 1; b >= 0; b--) {
      let _ = e[b];
      if (PhoneNumberCollectView.ALL_COUNTRY_CODES.includes(_)) {
        let u = c[_];
        this._locales.unshift({ code: _, name: u });
      }
    }
    let l = this._window.findChildByName("country_list");
    if (l != null) {
      for (let b of this._locales) l.addMenuItem(this.createCountrySelectorMenuItem(b.code, b.name));
      if (l.numMenuItems > 0) {
        l.selection = 0;
      }
    }
    TextWindowUtils.setHTMLLinkStyle(this._window.findChildByName("collect_summary"), 3369621, 16777215, 4306905);
    this._window.findChildByName("ok_button")?.disable();
    this.setInputStates(true);
  }
  createCountrySelectorMenuItem(e, t) {
    let r = this._component?.windowManager.buildFromXML(
      this._component.assets.getAssetByName("phonenumber_country_menu_item_xml")?.content,
    );
    if (r == null) throw new Error("Unable to build phone number country menu item.");
    r.name = e;
    let a = r.findChildByName("country_code");
    if (a != null) {
      a.caption = t;
    }
    return r;
  }
  get selectedCountryCode() {
    let e = this._window?.findChildByName("country_list");
    if (e == null || e.selection === -1) return "NOT_SELECTED";
    let t = this._locales[e.selection];
    return t != null ? t.code : "--";
  }
  onNeverAgainConfirmClose = __name((e, t) => {
    if (t.type === WindowEvent.WINDOW_EVENT_OK) {
      this._component?.setNeverAgain();
    }
    e.dispose();
  }, "onNeverAgainConfirmClose");
  setInputStates(e) {
    this._window?.findChildByName("ok_button")?.disable();
    let t = this._window?.findChildByName("phone_number_input");
    let r = this._window?.findChildByName("never_link");
    let a = this._window?.findChildByName("skip_link");
    let s = this._window?.findChildByName("header_button_close");
    let o = this._window?.findChildByName("country_list");
    if (e) {
      t?.enable();
      if (r != null) {
        r.visible = true;
      }
      if (a != null) {
        a.visible = true;
      }
      s?.enable();
      o?.enable();
    } else {
      t?.disable();
      if (r != null) {
        r.visible = false;
      }
      if (a != null) {
        a.visible = false;
      }
      s?.disable();
      o?.disable();
    }
  }
  onInput = __name((e, t) => {
    if (e.type === WindowMouseEvent.DOWN)
      switch (t.name) {
        case "header_button_close":
        case "skip_link":
          this._component?.setCollectViewMinimized(true);
          break;
        case "never_link":
          this._component?.windowManager.confirm(
            "${phone.number.never.again.confirm.title}",
            "${phone.number.never.again.confirm.text}",
            0,
            this.onNeverAgainConfirmClose,
          );
          break;
        case "ok_button":
          this._component?.sendTryPhoneNumber(
            this.selectedCountryCode,
            this._window?.findChildByName("phone_number_input")?.caption ?? "",
          );
          this.setInputStates(false);
          break;
        case "phone_number_input":
          if (this._inputTextNeedsClearing) {
            let a = this._window?.findChildByName("phone_number_input");
            if (a != null) {
              a.caption = "";
            }
            this._inputTextNeedsClearing = false;
          }
          let r = this._window?.findChildByName("phone_number_input");
          if (r != null) {
            r.textColor = 0;
          }
          break;
      }
    if (e.type === WindowKeyboardEvent.WINDOW_EVENT_KEY_UP && t.name === "phone_number_input") {
      if ((this._window?.findChildByName("phone_number_input")?.caption ?? "").length > 0) {
        this._window?.findChildByName("ok_button")?.enable();
      } else {
        this._window?.findChildByName("ok_button")?.disable();
      }
    }
  }, "onInput");
};
