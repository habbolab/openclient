function cloneStructuredForFileBridge(i) {
  return typeof structuredClone == "function" ? structuredClone(i) : i;
}
__name(cloneStructuredForFileBridge, "cloneStructuredForFileBridge");
function installKeyboardBridge(i, e, t) {
  let r = __name(
    (c) =>
      !c.altKey &&
      !c.getModifierState("AltGraph") &&
      (t ? c.metaKey && !c.ctrlKey : c.ctrlKey && !c.metaKey) &&
      (c.key.toLowerCase() === "v" || c.keyCode === 86),
    "isPasteShortcut",
  );
  let a = __name((c, f) => {
    let l = !t && !f.ctrlKey && !f.metaKey && !f.getModifierState("AltGraph");
    if ((l && f.altKey && /^Numpad[0-9]$/u.test(f.code)) || (l && f.altKey && f.key === "F4")) return;
    let _ = createKeyboardEvent(c, f, t);
    _.forwardedFromDom = true;
    (e.focus ?? e).dispatchEvent(_);
    !(r(f) && !_.isDefaultPrevented()) && ((l && f.key === "Alt") || f.preventDefault());
  }, "forwardKey");
  i.addEventListener("keydown", (c) => {
    i.focus();
    a(FlashKeyboardEvent.KEY_DOWN, c);
  });
  i.addEventListener("keyup", (c) => a(FlashKeyboardEvent.KEY_UP, c));
  let s = i.ownerDocument;
  let o = __name((c) => {
    let f = e.focus;
    if (!(s.activeElement !== i || c.defaultPrevented || !(f instanceof TextField) || c.clipboardData == null)) {
      c.preventDefault();
      f.insertText(c.clipboardData.getData("text/plain"));
    }
  }, "onPaste");
  let d = __name(() => s.addEventListener("paste", o), "listenForPaste");
  i.addEventListener("focus", d);
  i.addEventListener("blur", () => s.removeEventListener("paste", o));
  if (s.activeElement === i) {
    d();
  }
  i.addEventListener("keypress", (c) => {
    if (r(c)) return;
    let f = resolveCharCode(c, t);
    if (f >= 32) {
      (e.focus ?? e).dispatchEvent(new FlashKeyboardEvent(FlashKeyboardEvent.KEY_DOWN, true, true, f));
    }
    c.preventDefault();
  });
}
__name(installKeyboardBridge, "installKeyboardBridge");
function installMobileTextInputBridge(i, e, t, r = () => false) {
  let a = null;
  let s = null;
  let o = false;
  let d = false;
  let c = "";
  let f = /Mac|iPhone|iPad/u.test(navigator.platform);
  let l = window.visualViewport;
  let b = __name(() => s != null && document.activeElement === s, "active");
  let _ = __name((z) => {
    for (let Y = z; Y != null; Y = Y.parent) if (!Y.visible) return false;
    return z.stage === e && z.canEditSelection();
  }, "visible");
  let u = __name(() => {
    let z = s;
    a = null;
    s = null;
    o = false;
    d = false;
    c = "";
    if (z != null) {
      z.value = "";
      z.blur();
      z.remove();
    }
  }, "dismiss");
  let p = __name(() => {
    if (s == null || a == null) return;
    let z = l?.offsetLeft ?? 0;
    let Y = l?.offsetTop ?? 0;
    let X = l?.width ?? innerWidth;
    let ee = l?.height ?? innerHeight;
    if (a.nativeInputMode === "composer") {
      let _e = Math.max(1, Math.min(640, X - 16));
      let Se = Math.max(1, Math.min(44, ee - 16));
      s.style.left = `${z + (X - _e) / 2}px`;
      s.style.top = `${Y + Math.max(0, ee - Se - 8)}px`;
      s.style.width = `${_e}px`;
      s.style.height = `${Se}px`;
      return;
    }
    let te = i.getBoundingClientRect();
    let oe = a.localToGlobal(new FlashPoint());
    let He = te.width / Math.max(1, e.stageWidth);
    let le = te.height / Math.max(1, e.stageHeight);
    let Qe = Math.max(16, Math.min(a.width * He, te.width));
    let wt = Math.max(16, Math.min(a.height * le, 48));
    s.style.left = `${Math.max(z, Math.min(te.left + oe.x * He, z + X - Qe))}px`;
    s.style.top = `${Math.max(Y, Math.min(te.top + oe.y * le, Y + ee - wt))}px`;
    s.style.width = `${Qe}px`;
    s.style.height = `${wt}px`;
  }, "position");
  let m = __name(() => {
    if (a == null || s == null) return;
    if (!_(a) || e.focus !== a) {
      u();
      return;
    }
    p();
    if (o) return;
    let z = `${a.selectionBeginIndex}:${a.selectionEndIndex}`;
    if (s.value !== a.text || z !== c) {
      s.value = a.text;
      s.setSelectionRange(a.selectionBeginIndex, a.selectionEndIndex);
      c = z;
    }
  }, "sync");
  let v = __name(() => {
    if (!(!b() || a == null || s == null || o)) {
      a.setSelection(s.selectionStart ?? 0, s.selectionEnd ?? 0);
      c = `${a.selectionBeginIndex}:${a.selectionEndIndex}`;
    }
  }, "readSelection");
  let w = __name(() => {
    if (a == null || s == null || o) return;
    let z = a.text;
    let Y = s.value;
    if (z !== Y) {
      let X = 0;
      for (; X < z.length && X < Y.length && z[X] === Y[X];) X++;
      if (X > 0 && /[\uDC00-\uDFFF]/u.test(z[X] ?? "")) {
        X--;
      }
      let ee = z.length;
      let te = Y.length;
      for (; ee > X && te > X && z[ee - 1] === Y[te - 1];) {
        ee--;
        te--;
      }
      if (/[\uDC00-\uDFFF]/u.test(z[ee] ?? "")) {
        ee++;
        te++;
      }
      a.replaceRangeWithText(X, ee, Y.slice(X, te));
      if (a == null || s == null) return;
      c = "";
      m();
    } else v();
  }, "commit");
  let I = __name(() => {
    if (a != null) {
      a.dispatchEvent(new FlashKeyboardEvent(FlashKeyboardEvent.KEY_DOWN, true, true, 13, 13));
      a?.dispatchEvent(new FlashKeyboardEvent(FlashKeyboardEvent.KEY_UP, true, true, 13, 13));
      m();
    }
  }, "sendEnter");
  let C = __name((z) => {
    let Y = z.nativeInputMode === "composer";
    s = z.multiline && !z.displayAsPassword ? document.createElement("textarea") : document.createElement("input");
    if (s instanceof HTMLInputElement) {
      s.type = z.displayAsPassword ? "password" : "text";
    }
    s.dataset.habboMobileInput = "true";
    s.setAttribute("aria-label", Y ? "Room chat message" : z.displayAsPassword ? "Game password" : "Game text input");
    s.setAttribute("autocapitalize", "off");
    s.setAttribute("autocorrect", "off");
    s.setAttribute("autocomplete", "off");
    s.setAttribute("enterkeyhint", Y ? "send" : z.multiline ? "enter" : "done");
    s.spellcheck = false;
    Object.assign(s.style, {
      position: "fixed",
      opacity: "1",
      zIndex: "2147483647",
      pointerEvents: "auto",
      appearance: "none",
      outline: "none",
      boxShadow: "none",
      boxSizing: "border-box",
      fontSize: "16px",
      border: "0",
      padding: "0",
      margin: "0",
      background: "transparent",
      color: "transparent",
      caretColor: "transparent",
      resize: "none",
      touchAction: "manipulation",
      userSelect: "text",
      WebkitUserSelect: "text",
      WebkitTouchCallout: "default",
    });
    if (Y) {
      Object.assign(s.style, {
        fontFamily: "system-ui, sans-serif",
        padding: "0 12px",
        border: "1px solid #6a7c92",
        borderRadius: "8px",
        background: "#ffffff",
        color: "#17212e",
        caretColor: "#17212e",
      });
    }
    s.addEventListener("input", () => {
      if (!o) {
        w();
      }
    });
    s.addEventListener("compositionstart", () => {
      o = true;
    });
    s.addEventListener("compositionend", () => {
      o = false;
      w();
    });
    s.addEventListener("select", v);
    s.addEventListener("beforeinput", (X) => {
      let ee = X;
      if (!o && (ee.inputType === "insertLineBreak" || ee.inputType === "insertParagraph")) {
        X.preventDefault();
        if (!d) {
          I();
        }
        d = false;
      }
    });
    s.addEventListener("keydown", (X) => {
      let ee = X;
      if (ee.isComposing || ee.keyCode === 229 || a == null) return;
      let te = createKeyboardEvent(FlashKeyboardEvent.KEY_DOWN, ee, f);
      let oe = ee.key === "Enter" || ee.key === "Tab";
      te.handledByNativeInput = !oe;
      a.dispatchEvent(te);
      if (oe || te.isDefaultPrevented()) {
        ee.preventDefault();
      }
      if (ee.key === "Enter") {
        d = true;
      }
      m();
    });
    s.addEventListener("keyup", (X) => {
      let ee = X;
      if (a != null && !ee.isComposing) {
        a.dispatchEvent(createKeyboardEvent(FlashKeyboardEvent.KEY_UP, ee, f));
      }
      if (ee.key === "Enter") {
        d = false;
      }
    });
    s.addEventListener("blur", u);
    document.body.appendChild(s);
  }, "createEditor");
  let E = __name((z, Y) => {
    let X = i.getBoundingClientRect();
    let ee = t(((z - X.left) * e.stageWidth) / X.width, ((Y - X.top) * e.stageHeight) / X.height);
    return ee == null || !_(ee)
      ? (u(), false)
      : ((ee !== a || s == null) && (u(), (e.focus = ee), (a = ee), C(ee)),
        m(),
        s?.focus({ preventScroll: true }),
        b());
  }, "activate");
  let R = __name((z) => {
    if (!r() && (z.pointerType === "touch" || z.pointerType === "pen")) {
      E(z.clientX, z.clientY);
    }
  }, "pointerUp");
  let k = __name((z) => {
    if (r()) {
      z.preventDefault();
      return;
    }
    let Y = z.changedTouches[0];
    if (Y != null && E(Y.clientX, Y.clientY)) {
      z.preventDefault();
    }
  }, "touchEnd");
  let S = __name(() => {
    m();
  }, "focusChanged");
  let G = __name(() => {
    u();
    i.removeEventListener("pointerup", R);
    i.removeEventListener("touchend", k);
    e.removeEventListener(FlashFocusEvent.FOCUS_IN, S);
    e.removeEventListener(FlashFocusEvent.FOCUS_OUT, S);
    document.removeEventListener("selectionchange", v);
    l?.removeEventListener("resize", p);
    l?.removeEventListener("scroll", p);
    window.removeEventListener("pagehide", G);
  }, "dispose");
  i.addEventListener("pointerup", R);
  i.addEventListener("touchend", k, { passive: false });
  e.addEventListener(FlashFocusEvent.FOCUS_IN, S);
  e.addEventListener(FlashFocusEvent.FOCUS_OUT, S);
  document.addEventListener("selectionchange", v);
  l?.addEventListener("resize", p);
  l?.addEventListener("scroll", p);
  window.addEventListener("pagehide", G, { once: true });
  return {
    get active() {
      return b();
    },
    sync: m,
    dispose: G,
  };
}
__name(installMobileTextInputBridge, "installMobileTextInputBridge");
