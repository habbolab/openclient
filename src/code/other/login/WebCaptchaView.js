var WebCaptchaView = class WebCaptchaView extends FlashSprite {
  constructor(controller) {
    super();
    this._controller = controller;
    this.addEventListener(FlashEvent.ADDED_TO_STAGE, this.onAddedToStage);
  }
  static {
    __name(this, "WebCaptchaView");
  }
  static CAPTCHA_ENDPOINT = "/api/public/captcha";
  static TOKEN_KEY = "token=";
  _overlayElement = null;
  _captchaFrame = null;
  _pollId = 0;
  _disposed = false;
  dispose() {
    if (!this._disposed) {
      this._disposed = true;
      this.removeEventListener(FlashEvent.ADDED_TO_STAGE, this.onAddedToStage);
      if (this._pollId !== 0) {
        clearInterval(this._pollId);
        this._pollId = 0;
      }
      this._captchaFrame?.remove();
      this._overlayElement?.remove();
      this._captchaFrame = null;
      this._overlayElement = null;
      this._controller = null;
    }
  }
  onAddedToStage = __name((event) => {
    if (this._controller == null) return;
    let url = `${this._controller.getProperty(HabboProperty.WEB_API)}${WebCaptchaView.CAPTCHA_ENDPOINT}`;
    if (typeof document > "u") {
      this._controller.handleCaptchaError();
      return;
    }
    this._overlayElement = document.createElement("div");
    this._overlayElement.style.position = "fixed";
    this._overlayElement.style.left = "0";
    this._overlayElement.style.top = "100px";
    this._overlayElement.style.width = "100vw";
    this._overlayElement.style.height = "calc(100vh - 100px)";
    this._overlayElement.style.background = "rgba(0, 0, 0, 0.75)";
    this._overlayElement.style.zIndex = "2147483647";
    this._captchaFrame = document.createElement("iframe");
    this._captchaFrame.src = url;
    this._captchaFrame.style.border = "0";
    this._captchaFrame.style.width = "100%";
    this._captchaFrame.style.height = "100%";
    this._overlayElement.appendChild(this._captchaFrame);
    document.body.appendChild(this._overlayElement);
    this._pollId = window.setInterval(() => {
      let token = this.resolveToken();
      if (token != null && this._controller != null) {
        this._controller.handleCaptchaResult(token);
      }
    }, 250);
  }, "onAddedToStage");
  resolveToken() {
    let captchaFrame = this._captchaFrame;
    if (captchaFrame == null) return null;
    try {
      let href = captchaFrame.contentWindow?.location?.href ?? "";
      let index = href.indexOf(WebCaptchaView.TOKEN_KEY);
      return index < 0 ? null : href.substring(index + WebCaptchaView.TOKEN_KEY.length);
    } catch {
      return null;
    }
  }
};
