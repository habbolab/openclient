var SsoTokenAvailableEvent = class extends FlashEvent {
  constructor(t, ssoToken, a = false, s = false) {
    super(t, a, s);
    this.ssoToken = ssoToken;
  }
  static {
    __name(this, "SsoTokenAvailableEvent");
  }
  static SSO_TOKEN_AVAILABLE = "SSO_TOKEN_AVAILABLE";
};
