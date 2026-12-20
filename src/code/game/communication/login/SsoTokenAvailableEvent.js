var SsoTokenAvailableEvent = class extends FlashEvent {
  constructor(type, ssoToken, bubbles = false, cancelable = false) {
    super(type, bubbles, cancelable);
    this.ssoToken = ssoToken;
  }
  static {
    __name(this, "SsoTokenAvailableEvent");
  }
  static SSO_TOKEN_AVAILABLE = "SSO_TOKEN_AVAILABLE";
};
