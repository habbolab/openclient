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
    let keyboardEvent = createKeyboardEvent(c, f, t);
    keyboardEvent.forwardedFromDom = true;
    e._r3197faf107a697(keyboardEvent);
    !(r(f) && !keyboardEvent.isDefaultPrevented()) && ((l && f.key === "Alt") || f.preventDefault());
  }, "forwardKey");
  i.addEventListener("keydown", (c) => {
    i.focus();
    a(FlashKeyboardEvent.KEY_DOWN, c);
  });
  i.addEventListener("keyup", (c) => a(FlashKeyboardEvent.KEY_UP, c));
  let ownerDocument = i.ownerDocument;
  let o = __name((c) => {
    let focus = e.focus;
    if (!(
      ownerDocument.activeElement !== i ||
      c.defaultPrevented ||
      !(focus instanceof TextField) ||
      c.clipboardData == null
    )) {
      c.preventDefault();
      focus.insertText(c.clipboardData.getData("text/plain"));
    }
  }, "onPaste");
  let d = __name(() => ownerDocument.addEventListener("paste", o), "listenForPaste");
  i.addEventListener("focus", d);
  i.addEventListener("blur", () => ownerDocument.removeEventListener("paste", o));
  if (ownerDocument.activeElement === i) {
    d();
  }
  i.addEventListener("keypress", (c) => {
    if (r(c)) return;
    let f = resolveCharCode(c, t);
    if (f >= 32) {
      e._r3197faf107a697(new FlashKeyboardEvent(FlashKeyboardEvent.KEY_DOWN, true, true, f));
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
  let visualViewport = window.visualViewport;
  let b = __name(() => s != null && document.activeElement === s, "active");
  let _ = __name((z) => {
    for (let X = z; X != null; X = X.parent) if (!X.visible) return false;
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
    let offsetLeft = visualViewport?.offsetLeft ?? 0;
    let offsetTop = visualViewport?.offsetTop ?? 0;
    let width = visualViewport?.width ?? innerWidth;
    let height = visualViewport?.height ?? innerHeight;
    if (a.nativeInputMode === "composer") {
      let pe = Math.max(1, Math.min(640, width - 16));
      let De = Math.max(1, Math.min(44, height - 16));
      s.style.left = `${offsetLeft + (width - pe) / 2}px`;
      s.style.top = `${offsetTop + Math.max(0, height - De - 8)}px`;
      s.style.width = `${pe}px`;
      s.style.height = `${De}px`;
      return;
    }
    let boundingClientRect = i.getBoundingClientRect();
    let ce = a.localToGlobal(new FlashPoint());
    let Ue = boundingClientRect.width / Math.max(1, e.stageWidth);
    let me = boundingClientRect.height / Math.max(1, e.stageHeight);
    let Ye = Math.max(16, Math.min(a.width * Ue, boundingClientRect.width));
    let Ct = Math.max(16, Math.min(a.height * me, 48));
    s.style.left = `${Math.max(offsetLeft, Math.min(boundingClientRect.left + ce.x * Ue, offsetLeft + width - Ye))}px`;
    s.style.top = `${Math.max(offsetTop, Math.min(boundingClientRect.top + ce.y * me, offsetTop + height - Ct))}px`;
    s.style.width = `${Ye}px`;
    s.style.height = `${Ct}px`;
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
    let text = a.text;
    let value = s.value;
    if (text !== value) {
      let Y = 0;
      for (; Y < text.length && Y < value.length && text[Y] === value[Y];) Y++;
      if (Y > 0 && /[\uDC00-\uDFFF]/u.test(text[Y] ?? "")) {
        Y--;
      }
      let te = text.length;
      let J = value.length;
      for (; te > Y && J > Y && text[te - 1] === value[J - 1];) {
        te--;
        J--;
      }
      if (/[\uDC00-\uDFFF]/u.test(text[te] ?? "")) {
        te++;
        J++;
      }
      a._r48648951991421(Y, te, value.slice(Y, J));
      if (a == null || s == null) return;
      c = "";
      m();
    } else v();
  }, "commit");
  let I = __name(() => {
    if (a != null) {
      e._r3197faf107a697(new FlashKeyboardEvent(FlashKeyboardEvent.KEY_DOWN, true, true, 13, 13), a);
      if (a != null) {
        e._r3197faf107a697(new FlashKeyboardEvent(FlashKeyboardEvent.KEY_UP, true, true, 13, 13), a);
      }
      m();
    }
  }, "sendEnter");
  let C = __name((z) => {
    let X = z.nativeInputMode === "composer";
    s = z.multiline && !z.displayAsPassword ? document.createElement("textarea") : document.createElement("input");
    if (s instanceof HTMLInputElement) {
      s.type = z.displayAsPassword ? "password" : "text";
    }
    s.dataset.habboMobileInput = "true";
    s.setAttribute("aria-label", X ? "Room chat message" : z.displayAsPassword ? "Game password" : "Game text input");
    s.setAttribute("autocapitalize", "off");
    s.setAttribute("autocorrect", "off");
    s.setAttribute("autocomplete", "off");
    s.setAttribute("enterkeyhint", X ? "send" : z.multiline ? "enter" : "done");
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
    if (X) {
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
    s.addEventListener("beforeinput", (Y) => {
      let te = Y;
      if (!o && (te.inputType === "insertLineBreak" || te.inputType === "insertParagraph")) {
        Y.preventDefault();
        if (!d) {
          I();
        }
        d = false;
      }
    });
    s.addEventListener("keydown", (Y) => {
      let te = Y;
      if (te.isComposing || te.keyCode === 229 || a == null) return;
      let keyboardEvent = createKeyboardEvent(FlashKeyboardEvent.KEY_DOWN, te, f);
      let ce = te.key === "Enter" || te.key === "Tab";
      keyboardEvent.handledByNativeInput = !ce;
      e._r3197faf107a697(keyboardEvent, a);
      if (ce || keyboardEvent.isDefaultPrevented()) {
        te.preventDefault();
      }
      if (te.key === "Enter") {
        d = true;
      }
      m();
    });
    s.addEventListener("keyup", (Y) => {
      let te = Y;
      if (a != null && !te.isComposing) {
        e._r3197faf107a697(createKeyboardEvent(FlashKeyboardEvent.KEY_UP, te, f), a);
      }
      if (te.key === "Enter") {
        d = false;
      }
    });
    s.addEventListener("blur", u);
    document.body.appendChild(s);
  }, "createEditor");
  let W = __name((z, X) => {
    let boundingClientRect = i.getBoundingClientRect();
    let te = t(
      ((z - boundingClientRect.left) * e.stageWidth) / boundingClientRect.width,
      ((X - boundingClientRect.top) * e.stageHeight) / boundingClientRect.height,
    );
    return te == null || !_(te)
      ? (u(), false)
      : ((te !== a || s == null) && (u(), (e.focus = te), (a = te), C(te)),
        m(),
        s?.focus({ preventScroll: true }),
        b());
  }, "activate");
  let T = __name((z) => {
    if (!r() && (z.pointerType === "touch" || z.pointerType === "pen")) {
      W(z.clientX, z.clientY);
    }
  }, "pointerUp");
  let k = __name((z) => {
    if (r()) {
      z.preventDefault();
      return;
    }
    let X = z.changedTouches[0];
    if (X != null && W(X.clientX, X.clientY)) {
      z.preventDefault();
    }
  }, "touchEnd");
  let S = __name(() => {
    m();
  }, "focusChanged");
  let V = __name(() => {
    u();
    i.removeEventListener("pointerup", T);
    i.removeEventListener("touchend", k);
    e.removeEventListener(FlashFocusEvent.FOCUS_IN, S);
    e.removeEventListener(FlashFocusEvent.FOCUS_OUT, S);
    document.removeEventListener("selectionchange", v);
    visualViewport?.removeEventListener("resize", p);
    visualViewport?.removeEventListener("scroll", p);
    window.removeEventListener("pagehide", V);
  }, "dispose");
  i.addEventListener("pointerup", T);
  i.addEventListener("touchend", k, { passive: false });
  e.addEventListener(FlashFocusEvent.FOCUS_IN, S);
  e.addEventListener(FlashFocusEvent.FOCUS_OUT, S);
  document.addEventListener("selectionchange", v);
  visualViewport?.addEventListener("resize", p);
  visualViewport?.addEventListener("scroll", p);
  window.addEventListener("pagehide", V, { once: true });
  return {
    get active() {
      return b();
    },
    sync: m,
    dispose: V,
  };
}
__name(installMobileTextInputBridge, "installMobileTextInputBridge");
