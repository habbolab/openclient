var SsoTokenAvailableEvent = class extends FlashEvent {
  constructor(t, r, a = false, s = false) {
    super(t, a, s);
    this.ssoToken = r;
  }
  static {
    __name(this, "SsoTokenAvailableEvent");
  }
  static SSO_TOKEN_AVAILABLE = "SSO_TOKEN_AVAILABLE";
};
