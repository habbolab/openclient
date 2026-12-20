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
  constructor(component, preferredCountries) {
    this._component = component;
    this.createWindow(preferredCountries);
  }
  dispose() {
    this._window?.dispose();
    this._window = null;
    this._component = null;
    this._locales = [];
  }
  handleSubmitFailure(event) {
    let childByName = this._window?.findChildByName("phone_number_input");
    if (childByName != null) {
      childByName.caption = "";
    }
    this._inputTextNeedsClearing = true;
    this.setInputStates(true);
  }
  createWindow(preferredCountries) {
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
    let childByName = this._window.findChildByName("never_link");
    let childByName2 = this._window.findChildByName("skip_link");
    let childByName3 = this._window.findChildByName("ok_button");
    let closeButton = this._window.findChildByName("header_button_close");
    let phoneNumberInput = this._window.findChildByName("phone_number_input");
    if (childByName != null) {
      childByName.procedure = this.onInput;
    }
    if (childByName2 != null) {
      childByName2.procedure = this.onInput;
    }
    if (childByName3 != null) {
      childByName3.procedure = this.onInput;
    }
    if (closeButton != null) {
      closeButton.procedure = this.onInput;
    }
    if (phoneNumberInput != null) {
      phoneNumberInput.procedure = this.onInput;
      phoneNumberInput.maxChars = PhoneNumberCollectView.INPUT_MAX_CHARS;
    }
    let localization = this._component.localizationManager.getLocalization("phone.number.collect.countries") ?? "{}";
    let value = new JSONDecoder(localization, false).getValue();
    let countryCodes = PhoneNumberCollectView.ALL_COUNTRY_CODES.concat();
    this._locales = [];
    for (let b of countryCodes) {
      let _ = value[b];
      if (_ != null && _.length > 0) {
        this._locales.push({ code: b, name: _ });
      }
    }
    this._locales.sort((first, second) => first.name.localeCompare(second.name));
    for (let i = preferredCountries.length - 1; i >= 0; i--) {
      let _ = preferredCountries[i];
      if (PhoneNumberCollectView.ALL_COUNTRY_CODES.includes(_)) {
        let countryName = value[_];
        this._locales.unshift({ code: _, name: countryName });
      }
    }
    let countryList = this._window.findChildByName("country_list");
    if (countryList != null) {
      for (let b of this._locales) countryList.addMenuItem(this.createCountrySelectorMenuItem(b.code, b.name));
      if (countryList.numMenuItems > 0) {
        countryList.selection = 0;
      }
    }
    TextWindowUtils.setHTMLLinkStyle(this._window.findChildByName("collect_summary"), 3369621, 16777215, 4306905);
    this._window.findChildByName("ok_button")?.disable();
    this.setInputStates(true);
  }
  createCountrySelectorMenuItem(countryCode, countryName) {
    let menuItem = this._component?.windowManager.buildFromXML(
      this._component.assets.getAssetByName("phonenumber_country_menu_item_xml")?.content,
    );
    if (menuItem == null) throw new Error("Unable to build phone number country menu item.");
    menuItem.name = countryCode;
    let childByName = menuItem.findChildByName("country_code");
    if (childByName != null) {
      childByName.caption = countryName;
    }
    return menuItem;
  }
  get selectedCountryCode() {
    let childByName = this._window?.findChildByName("country_list");
    if (childByName == null || childByName.selection === -1) return "NOT_SELECTED";
    let locale = this._locales[childByName.selection];
    return locale != null ? locale.code : "--";
  }
  onNeverAgainConfirmClose = __name((alert, event) => {
    if (event.type === WindowEvent.WINDOW_EVENT_OK) {
      this._component?.setNeverAgain();
    }
    alert.dispose();
  }, "onNeverAgainConfirmClose");
  setInputStates(enabled) {
    this._window?.findChildByName("ok_button")?.disable();
    let childByName = this._window?.findChildByName("phone_number_input");
    let childByName2 = this._window?.findChildByName("never_link");
    let childByName3 = this._window?.findChildByName("skip_link");
    let closeButton = this._window?.findChildByName("header_button_close");
    let countryList = this._window?.findChildByName("country_list");
    if (enabled) {
      childByName?.enable();
      if (childByName2 != null) {
        childByName2.visible = true;
      }
      if (childByName3 != null) {
        childByName3.visible = true;
      }
      closeButton?.enable();
      countryList?.enable();
    } else {
      childByName?.disable();
      if (childByName2 != null) {
        childByName2.visible = false;
      }
      if (childByName3 != null) {
        childByName3.visible = false;
      }
      closeButton?.disable();
      countryList?.disable();
    }
  }
  onInput = __name((event, window) => {
    if (event.type === WindowMouseEvent.DOWN)
      switch (window.name) {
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
            let childByName = this._window?.findChildByName("phone_number_input");
            if (childByName != null) {
              childByName.caption = "";
            }
            this._inputTextNeedsClearing = false;
          }
          let childByName = this._window?.findChildByName("phone_number_input");
          if (childByName != null) {
            childByName.textColor = 0;
          }
          break;
      }
    if (event.type === WindowKeyboardEvent.WINDOW_EVENT_KEY_UP && window.name === "phone_number_input") {
      if ((this._window?.findChildByName("phone_number_input")?.caption ?? "").length > 0) {
        this._window?.findChildByName("ok_button")?.enable();
      } else {
        this._window?.findChildByName("ok_button")?.disable();
      }
    }
  }, "onInput");
};
