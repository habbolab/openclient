var VerificationCodeInputView = class VerificationCodeInputView {
  static {
    __name(this, "VerificationCodeInputView");
  }
  static INPUT_MAX_CHARS = 10;
  _component;
  _window = null;
  _inputTextNeedsClearing = true;
  _waitTimer = null;
  constructor(e) {
    this._component = e;
    this.createWindow();
  }
  dispose() {
    this._window?.dispose();
    this._window = null;
    this._waitTimer?.reset();
    this._waitTimer = null;
    this._component = null;
  }
  handleSubmitFailure(e) {
    this._component?.windowManager.alert("${generic.alert.title}", "${phone.number.verify.error." + e + "}", 0, null);
    let t = this._window?.findChildByName("verification_code_input");
    if (t != null) {
      t.textColor = 16711680;
      t.enable();
    }
    this._inputTextNeedsClearing = true;
  }
  showRetry() {
    let e = this._window?.findChildByName("did_not_receive_code_link");
    if (e != null) {
      e.visible = true;
    }
    let t = this._window?.findChildByName("retry_wait_label");
    if (t != null) {
      t.visible = false;
    }
  }
  showWaitForRetry() {
    let e = this._window?.findChildByName("did_not_receive_code_link");
    if (e != null) {
      e.visible = false;
    }
    let t = this._window?.findChildByName("retry_wait_label");
    if (t != null) {
      t.visible = true;
    }
    this.onWaitTimer();
    this._waitTimer = new Timer(1e3);
    this._waitTimer.addEventListener(TimerEvent.TIMER, this.onWaitTimer);
    this._waitTimer.start();
  }
  createWindow() {
    if (this._window != null || this._component == null) return;
    this._window = this._component.windowManager.buildFromXML(
      this._component.assets.getAssetByName("phonenumber_verify_xml")?.content,
    );
    this._window?.center();
    if (this._window?.findChildByName("wait_link") != null) {
      this._window.findChildByName("wait_link").procedure = this.onInputButtons;
    }
    if (this._window?.findChildByName("ok_button") != null) {
      this._window.findChildByName("ok_button").procedure = this.onInputButtons;
    }
    if (this._window?.findChildByName("header_button_close") != null) {
      this._window.findChildByName("header_button_close").visible = false;
    }
    if (this._window?.findChildByName("verification_code_input") != null) {
      this._window.findChildByName("verification_code_input").procedure = this.onInputButtons;
    }
    if (this._window?.findChildByName("did_not_receive_code_link") != null) {
      this._window.findChildByName("did_not_receive_code_link").procedure = this.onInputButtons;
    }
    this._window?.findChildByName("ok_button")?.disable();
    this._window?.findChildByName("verification_code_input")?.enable();
    if (this._component.retryEnableTime - getTimer() <= 0) {
      this.showRetry();
    } else {
      this.showWaitForRetry();
    }
    let e = this._window?.findChildByName("verification_code_input");
    if (e != null) {
      e.maxChars = VerificationCodeInputView.INPUT_MAX_CHARS;
    }
    this._inputTextNeedsClearing = true;
  }
  onInputButtons = __name((e, t) => {
    if (e.type === WindowMouseEvent.CLICK)
      switch (t.name) {
        case "header_button_close":
        case "wait_link":
          this._component?.setVerifyViewMinimized(true);
          break;
        case "did_not_receive_code_link":
          this._component?.requestPhoneNumberCollectionReset();
          break;
        case "ok_button":
          this._component?.sendTryVerificationCode(
            this._window?.findChildByName("verification_code_input")?.caption ?? "",
          );
          this._window?.findChildByName("ok_button")?.disable();
          this._window?.findChildByName("verification_code_input")?.disable();
          break;
        case "verification_code_input":
          if (this._inputTextNeedsClearing) {
            let a = this._window?.findChildByName("verification_code_input");
            if (a != null) {
              a.caption = "";
            }
            this._inputTextNeedsClearing = false;
          }
          this._window?.findChildByName("ok_button")?.enable();
          let r = this._window?.findChildByName("verification_code_input");
          if (r != null) {
            r.textColor = 0;
          }
          break;
      }
  }, "onInputButtons");
  onWaitTimer = __name((e = null) => {
    if (this._component == null || this._window == null) return;
    let t = this._component.localizationManager.getLocalization("phone.number.verify.wait.remaining", "");
    let r = Math.max(0, Math.trunc((this._component.retryEnableTime - getTimer()) / 1e3));
    t = t.replace("{0}", `${r}`);
    let a = this._window.findChildByName("retry_wait_label");
    if (a != null) {
      a.text = t;
    }
    if (r === 0) {
      this._waitTimer?.stop();
      this._waitTimer = null;
      this.showRetry();
    }
  }, "onWaitTimer");
};
