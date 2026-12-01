function dispatchFrameEventToBranch(i, e) {
  i.dispatchEvent?.(new FlashEvent(e));
  for (let t of i.getDisplayChildren?.() ?? []) dispatchFrameEventToBranch(t, e);
}
__name(dispatchFrameEventToBranch, "dispatchFrameEventToBranch");
function installMouseBridge(i, e) {
  let t = false;
  let r = null;
  let a = null;
  let s = 0;
  let o = false;
  let d = false;
  let c = __name((_, u) => Math.hypot(_.clientX - u.clientX, _.clientY - u.clientY), "distanceBetween");
  let f = __name((_, u, p) => {
    let m = resolveCanvasPoint(i, u, e);
    let v = p?.stageX ?? m.x;
    let w = p?.stageY ?? m.y;
    let I = v;
    let C = w;
    e.setMousePosition(v, w);
    if (_ === FlashMouseEvent.MOUSE_WHEEL && e.hasCaptureListener(_)) {
      let k = new FlashMouseEvent(
        _,
        true,
        false,
        I,
        C,
        null,
        isShortcutModifierPressed(u),
        u.altKey,
        u.shiftKey,
        t,
        p?.delta ?? 0,
        v,
        w,
        u.detail,
      );
      k.target = findDeepestDisplayObjectAtPoint(e, v, w) ?? e;
      e.dispatchCaptureEvent(k);
      if (k.isPropagationStopped) return;
    }
    let E =
      shouldDispatchExclusiveDisplayMouseEvent(_) &&
      dispatchExclusiveDisplayMouseEvent(e, _, v, w, u, t, p?.delta ?? 0);
    let R =
      !E &&
      (_ === FlashMouseEvent.CLICK || _ === FlashMouseEvent.DOUBLE_CLICK) &&
      dispatchDisplayObjectMouseEvent(e, _, v, w, u, t, p?.delta ?? 0);
    if (!(E || R)) {
      e.dispatchEvent(
        new FlashMouseEvent(
          _,
          false,
          false,
          I,
          C,
          null,
          isShortcutModifierPressed(u),
          u.altKey,
          u.shiftKey,
          t,
          p?.delta ?? 0,
          v,
          w,
          u.detail,
        ),
      );
    }
  }, "dispatchMouseEvent");
  i.addEventListener(
    "pointerdown",
    (_) => {
      if (_.pointerType === "mouse") {
        if (r == null && a == null) {
          o = false;
          d = false;
        }
        return;
      }
      if (!(_.button !== 0 || a != null) && !(_.pointerType !== "touch" && _.pointerType !== "pen")) {
        if (r != null) {
          if (d || _.pointerType !== "touch" || r.pointerType !== "touch" || _.pointerId === r.pointerId) return;
          _.preventDefault();
          e.dispatchEvent(new FlashEvent(FlashMouseEvent.POINTER_CANCEL));
          f(FlashMouseEvent.MOUSE_UP, r);
          t = false;
          a = _;
          s = c(r, a);
          d = true;
        } else {
          if (!_.isPrimary) return;
          _.preventDefault();
          o = true;
          d = false;
          r = _;
          let u = resolveCanvasPoint(i, _, e);
          updateFocusedTextFieldOnMouseDown(e, u.x, u.y);
          f(FlashMouseEvent.MOUSE_MOVE, _);
          t = true;
          f(FlashMouseEvent.MOUSE_DOWN, _);
        }
        try {
          i.setPointerCapture?.(_.pointerId);
        } catch {}
      }
    },
    { passive: false },
  );
  i.addEventListener("pointermove", (_) => {
    if (r?.pointerId === _.pointerId) r = _;
    else if (a?.pointerId === _.pointerId) a = _;
    else return;
    if (!d) {
      f(FlashMouseEvent.MOUSE_MOVE, _);
      return;
    }
    if (r == null || a == null) return;
    let u = c(r, a);
    if (Math.abs(u - s) < 12 || (u < s * 1.5 && u > s / 1.5)) return;
    let p = Math.sign(u - s);
    s = u;
    f(
      FlashMouseEvent.MOUSE_WHEEL,
      new WheelEvent("wheel", {
        clientX: (r.clientX + a.clientX) / 2,
        clientY: (r.clientY + a.clientY) / 2,
        ctrlKey: true,
      }),
      { delta: p },
    );
  });
  let l = __name((_) => {
    if (r?.pointerId === _.pointerId) {
      if (!d) {
        f(FlashMouseEvent.MOUSE_UP, _);
        t = false;
      }
      r = null;
    } else {
      if (a?.pointerId === _.pointerId) {
        a = null;
      }
    }
  }, "finishTouch");
  i.addEventListener("pointerup", l);
  let b = __name((_) => {
    if (r?.pointerId === _.pointerId) {
      e.dispatchEvent(new FlashEvent(FlashMouseEvent.POINTER_CANCEL));
      l(r);
    } else {
      if (a?.pointerId === _.pointerId) {
        l(a);
      }
    }
  }, "cancelTouch");
  i.addEventListener("pointercancel", b);
  i.addEventListener("lostpointercapture", b);
  i.addEventListener("mousemove", (_) => {
    if (!(r != null || a != null)) {
      f(FlashMouseEvent.MOUSE_MOVE, _);
    }
  });
  i.addEventListener("mousedown", (_) => {
    if (o) {
      _.preventDefault();
      return;
    }
    i.focus();
    if (_.button !== 0) return;
    let u = resolveCanvasPoint(i, _, e);
    updateFocusedTextFieldOnMouseDown(e, u.x, u.y);
    t = true;
    f(FlashMouseEvent.MOUSE_DOWN, _);
  });
  i.addEventListener("mouseup", (_) => {
    if (!o) {
      if (_.button === 0) {
        f(FlashMouseEvent.MOUSE_UP, _);
        t = false;
      }
    }
  });
  i.addEventListener("click", (_) => {
    if (!(_.button !== 0 || (d && _.detail !== 0))) {
      f(FlashMouseEvent.CLICK, _);
    }
  });
  i.addEventListener("dblclick", (_) => {
    if (!(_.button !== 0 || d)) {
      f(FlashMouseEvent.DOUBLE_CLICK, _);
    }
  });
  i.addEventListener("contextmenu", (_) => {
    if (!o && _.button === 2) {
      _.preventDefault();
      f(FlashMouseEvent.RIGHT_CLICK, _);
    }
  });
  i.addEventListener(
    "wheel",
    (_) => {
      let u = resolveFlashWheelEvent(_);
      if (u != null) {
        if (shouldSuppressBrowserCtrlWheelDefault(_)) {
          _.preventDefault();
        }
        f(u.type, _, { delta: u.delta });
      }
    },
    { passive: false },
  );
  i.addEventListener("mouseenter", (_) => {
    f(FlashMouseEvent.MOUSE_OVER, _);
  });
  i.addEventListener("mouseleave", () => {
    if (!(r != null || a != null)) {
      t = false;
      e.dispatchEvent(new FlashEvent(FlashEvent.MOUSE_LEAVE));
      e.dispatchEvent(new FlashMouseEvent(FlashMouseEvent.MOUSE_OUT, false, false));
    }
  });
  return () => d;
}
__name(installMouseBridge, "installMouseBridge");
function updateFocusedTextFieldOnMouseDown(i, e, t) {
  let r = i.focus;
  let a = findDisplayMouseTarget(i, e, t, FlashMouseEvent.MOUSE_DOWN, false);
  let s = a instanceof TextField && a.selectable ? a : null;
  if (r == null) {
    if (s == null) {
      i.dispatchEvent(new FlashFocusEvent(FlashFocusEvent.MOUSE_FOCUS_CHANGE));
    }
    return;
  }
  if (r instanceof TextField) {
    if (s != null && s !== r) {
      i.focus = s;
      return;
    }
    if (!(displayObjectContainsStagePoint(r, e, t) || r.keepsFocusOnOutsideClick)) {
      i.focus = null;
    }
  }
}
__name(updateFocusedTextFieldOnMouseDown, "updateFocusedTextFieldOnMouseDown");
