function installKeyboardBridge(canvas, stage, isMac) {
  let ownerDocument = canvas.ownerDocument;
  let nativeInput = null;
  let isPasteShortcut = __name(
    (event) =>
      !event.altKey &&
      !event.getModifierState("AltGraph") &&
      (isMac ? event.metaKey && !event.ctrlKey : event.ctrlKey && !event.metaKey) &&
      (event.key?.toLowerCase() === "v" || event.keyCode === 86),
    "isPasteShortcut",
  );
  let forwardKey = __name((type, event) => {
    let altOnly = !isMac && !event.ctrlKey && !event.metaKey && !event.getModifierState("AltGraph");
    if (
      (altOnly && event.altKey && /^Numpad[0-9]$/u.test(event.code)) ||
      (altOnly && event.altKey && event.key === "F4")
    )
      return;
    let keyboardEvent = createKeyboardEvent(type, event, isMac);
    let handledByNativeInput =
      nativeInput != null &&
      event.target === nativeInput &&
      type === FlashKeyboardEvent.KEY_DOWN &&
      (event.key === "Dead" || event.keyCode === 229 || keyboardEvent.charCode >= 32);
    keyboardEvent.handledByNativeInput = handledByNativeInput;
    keyboardEvent.forwardedFromDom = true;
    stage.dispatchKeyboardEventWithCapture(keyboardEvent);
    !((handledByNativeInput || isPasteShortcut(event)) && !keyboardEvent.isDefaultPrevented()) &&
      ((altOnly && event.key === "Alt") || event.preventDefault());
  }, "forwardKey");
  canvas.addEventListener("keydown", (event) => {
    canvas.focus();
    forwardKey(FlashKeyboardEvent.KEY_DOWN, event);
  });
  canvas.addEventListener("keyup", (event) => forwardKey(FlashKeyboardEvent.KEY_UP, event));
  let onPaste = __name((event) => {
    let focus = stage.focus;
    if (!(
      (ownerDocument.activeElement !== canvas && ownerDocument.activeElement !== nativeInput) ||
      event.defaultPrevented ||
      !(focus instanceof TextField) ||
      event.clipboardData == null
    )) {
      event.preventDefault();
      focus.insertText(event.clipboardData.getData("text/plain"));
    }
  }, "onPaste");
  let listenForPaste = __name(() => ownerDocument.addEventListener("paste", onPaste), "listenForPaste");
  let stopListeningForPaste = __name(
    () => ownerDocument.removeEventListener("paste", onPaste),
    "stopListeningForPaste",
  );
  canvas.addEventListener("focus", listenForPaste);
  canvas.addEventListener("blur", stopListeningForPaste);
  if (ownerDocument.activeElement === canvas) {
    listenForPaste();
  }
  canvas.addEventListener("keypress", (event) => {
    if (isPasteShortcut(event)) return;
    let charCode = resolveCharCode(event, isMac);
    if (charCode >= 32) {
      stage.dispatchKeyboardEventWithCapture(new FlashKeyboardEvent(FlashKeyboardEvent.KEY_DOWN, true, true, charCode));
    }
    event.preventDefault();
  });
  if (!isMac || navigator.maxTouchPoints > 0) return;
  let focusEditor = __name(() => {
    let focus = stage.focus;
    if (
      ownerDocument.activeElement !== canvas ||
      !(focus instanceof TextField) ||
      !focus.canEditSelection() ||
      focus.stage !== stage
    )
      return;
    let element = ownerDocument.createElement("input");
    element.type = focus.displayAsPassword ? "password" : "text";
    element.tabIndex = -1;
    element.autocomplete = "off";
    element.spellcheck = false;
    element.setAttribute("autocorrect", "off");
    element.setAttribute("aria-label", "Game text input");
    Object.assign(element.style, { position: "fixed", top: "0", left: "0", opacity: "0", pointerEvents: "none" });
    let composing = false;
    let commit = __name((text) => {
      element.value = "";
      if (
        text &&
        nativeInput === element &&
        stage.focus === focus &&
        focus.stage === stage &&
        focus.canEditSelection()
      ) {
        focus.insertText(text.normalize("NFC"));
      }
    }, "commit");
    element.addEventListener("compositionstart", () => {
      composing = true;
    });
    element.addEventListener("compositionend", (compositionEvent) => {
      composing = false;
      commit(compositionEvent.data);
    });
    element.addEventListener("input", (inputEvent) => {
      if (!composing) {
        if (inputEvent instanceof InputEvent && inputEvent.inputType === "insertFromComposition") {
          element.value = "";
        } else {
          commit(element.value);
        }
      }
    });
    element.addEventListener("keydown", (keyEvent) => {
      if (!composing && !keyEvent.isComposing) {
        forwardKey(FlashKeyboardEvent.KEY_DOWN, keyEvent);
      }
    });
    element.addEventListener("keyup", (keyEvent) => {
      if (!composing && !keyEvent.isComposing) {
        forwardKey(FlashKeyboardEvent.KEY_UP, keyEvent);
      }
    });
    let restoreCanvas = __name(() => canvas.focus({ preventScroll: true }), "restoreCanvas");
    focus.addEventListener(FlashFocusEvent.FOCUS_OUT, restoreCanvas);
    element.addEventListener("focus", listenForPaste);
    element.addEventListener("blur", () => {
      focus.removeEventListener(FlashFocusEvent.FOCUS_OUT, restoreCanvas);
      stopListeningForPaste();
      nativeInput = null;
      element.value = "";
      element.remove();
    });
    nativeInput = element;
    ownerDocument.body.appendChild(element);
    element.focus({ preventScroll: true });
  }, "focusEditor");
  canvas.addEventListener("focus", () => queueMicrotask(focusEditor));
  stage.addEventListener(FlashFocusEvent.FOCUS_IN, focusEditor);
  focusEditor();
}
__name(installKeyboardBridge, "installKeyboardBridge");
function installMobileTextInputBridge(canvas, stage, findTextFieldAtPoint, isActivationSuppressed = () => false) {
  let textField = null;
  let editor = null;
  let composing = false;
  let enterSentByKeydown = false;
  let lastSelection = "";
  let isMac = /Mac|iPhone|iPad/u.test(navigator.platform);
  let visualViewport = window.visualViewport;
  let active = __name(() => editor != null && document.activeElement === editor, "active");
  let visible = __name((textField) => {
    for (let ancestor = textField; ancestor != null; ancestor = ancestor.parent) if (!ancestor.visible) return false;
    return textField.stage === stage && textField.canEditSelection();
  }, "visible");
  let dismiss = __name(() => {
    let oldEditor = editor;
    textField = null;
    editor = null;
    composing = false;
    enterSentByKeydown = false;
    lastSelection = "";
    if (oldEditor != null) {
      oldEditor.value = "";
      oldEditor.blur();
      oldEditor.remove();
    }
  }, "dismiss");
  let position = __name(() => {
    if (editor == null || textField == null) return;
    let offsetLeft = visualViewport?.offsetLeft ?? 0;
    let offsetTop = visualViewport?.offsetTop ?? 0;
    let width = visualViewport?.width ?? innerWidth;
    let height = visualViewport?.height ?? innerHeight;
    if (textField.nativeInputMode === "composer") {
      let composerWidth = Math.max(1, Math.min(640, width - 16));
      let composerHeight = Math.max(1, Math.min(44, height - 16));
      editor.style.left = `${offsetLeft + (width - composerWidth) / 2}px`;
      editor.style.top = `${offsetTop + Math.max(0, height - composerHeight - 8)}px`;
      editor.style.width = `${composerWidth}px`;
      editor.style.height = `${composerHeight}px`;
      return;
    }
    let boundingClientRect = canvas.getBoundingClientRect();
    let globalPoint = textField.localToGlobal(new FlashPoint());
    let scaleX = boundingClientRect.width / Math.max(1, stage.stageWidth);
    let scaleY = boundingClientRect.height / Math.max(1, stage.stageHeight);
    let editorWidth = Math.max(16, Math.min(textField.width * scaleX, boundingClientRect.width));
    let editorHeight = Math.max(16, Math.min(textField.height * scaleY, 48));
    editor.style.left = `${Math.max(offsetLeft, Math.min(boundingClientRect.left + globalPoint.x * scaleX, offsetLeft + width - editorWidth))}px`;
    editor.style.top = `${Math.max(offsetTop, Math.min(boundingClientRect.top + globalPoint.y * scaleY, offsetTop + height - editorHeight))}px`;
    editor.style.width = `${editorWidth}px`;
    editor.style.height = `${editorHeight}px`;
  }, "position");
  let sync = __name(() => {
    if (textField == null || editor == null) return;
    if (!visible(textField) || stage.focus !== textField) {
      dismiss();
      return;
    }
    position();
    if (composing) return;
    let selectionKey = `${textField.selectionBeginIndex}:${textField.selectionEndIndex}`;
    if (editor.value !== textField.text || selectionKey !== lastSelection) {
      editor.value = textField.text;
      editor.setSelectionRange(textField.selectionBeginIndex, textField.selectionEndIndex);
      lastSelection = selectionKey;
    }
  }, "sync");
  let readSelection = __name(() => {
    if (!(!active() || textField == null || editor == null || composing)) {
      textField.setSelection(editor.selectionStart ?? 0, editor.selectionEnd ?? 0);
      lastSelection = `${textField.selectionBeginIndex}:${textField.selectionEndIndex}`;
    }
  }, "readSelection");
  let commit = __name(() => {
    if (textField == null || editor == null || composing) return;
    let text = textField.text;
    let value = editor.value;
    if (text !== value) {
      let prefixLength = 0;
      for (; prefixLength < text.length && prefixLength < value.length && text[prefixLength] === value[prefixLength];)
        prefixLength++;
      if (prefixLength > 0 && /[\uDC00-\uDFFF]/u.test(text[prefixLength] ?? "")) {
        prefixLength--;
      }
      let textEnd = text.length;
      let valueEnd = value.length;
      for (; textEnd > prefixLength && valueEnd > prefixLength && text[textEnd - 1] === value[valueEnd - 1];) {
        textEnd--;
        valueEnd--;
      }
      if (/[\uDC00-\uDFFF]/u.test(text[textEnd] ?? "")) {
        textEnd++;
        valueEnd++;
      }
      textField.replaceSelectionRange(prefixLength, textEnd, value.slice(prefixLength, valueEnd));
      if (textField == null || editor == null) return;
      lastSelection = "";
      sync();
    } else readSelection();
  }, "commit");
  let sendEnter = __name(() => {
    if (textField != null) {
      stage.dispatchKeyboardEventWithCapture(
        new FlashKeyboardEvent(FlashKeyboardEvent.KEY_DOWN, true, true, 13, 13),
        textField,
      );
      if (textField != null) {
        stage.dispatchKeyboardEventWithCapture(
          new FlashKeyboardEvent(FlashKeyboardEvent.KEY_UP, true, true, 13, 13),
          textField,
        );
      }
      sync();
    }
  }, "sendEnter");
  let createEditor = __name((inputField) => {
    let isComposer = inputField.nativeInputMode === "composer";
    editor =
      inputField.multiline && !inputField.displayAsPassword
        ? document.createElement("textarea")
        : document.createElement("input");
    if (editor instanceof HTMLInputElement) {
      editor.type = inputField.displayAsPassword ? "password" : "text";
    }
    editor.dataset.habboMobileInput = "true";
    editor.setAttribute(
      "aria-label",
      isComposer ? "Room chat message" : inputField.displayAsPassword ? "Game password" : "Game text input",
    );
    editor.setAttribute("autocapitalize", "off");
    editor.setAttribute("autocorrect", "off");
    editor.setAttribute("autocomplete", "off");
    editor.setAttribute("enterkeyhint", isComposer ? "send" : inputField.multiline ? "enter" : "done");
    editor.spellcheck = false;
    Object.assign(editor.style, {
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
    if (isComposer) {
      Object.assign(editor.style, {
        fontFamily: "system-ui, sans-serif",
        padding: "0 12px",
        border: "1px solid #6a7c92",
        borderRadius: "8px",
        background: "#ffffff",
        color: "#17212e",
        caretColor: "#17212e",
      });
    }
    editor.addEventListener("input", () => {
      if (!composing) {
        commit();
      }
    });
    editor.addEventListener("compositionstart", () => {
      composing = true;
    });
    editor.addEventListener("compositionend", () => {
      composing = false;
      commit();
    });
    editor.addEventListener("select", readSelection);
    editor.addEventListener("beforeinput", (event) => {
      let inputEvent = event;
      if (!composing && (inputEvent.inputType === "insertLineBreak" || inputEvent.inputType === "insertParagraph")) {
        event.preventDefault();
        if (!enterSentByKeydown) {
          sendEnter();
        }
        enterSentByKeydown = false;
      }
    });
    editor.addEventListener("keydown", (event) => {
      let keyEvent = event;
      if (keyEvent.isComposing || keyEvent.keyCode === 229 || textField == null) return;
      let keyboardEvent = createKeyboardEvent(FlashKeyboardEvent.KEY_DOWN, keyEvent, isMac);
      let isCommitKey = keyEvent.key === "Enter" || keyEvent.key === "Tab";
      keyboardEvent.handledByNativeInput = !isCommitKey;
      stage.dispatchKeyboardEventWithCapture(keyboardEvent, textField);
      if (isCommitKey || keyboardEvent.isDefaultPrevented()) {
        keyEvent.preventDefault();
      }
      if (keyEvent.key === "Enter") {
        enterSentByKeydown = true;
      }
      sync();
    });
    editor.addEventListener("keyup", (event) => {
      let keyEvent = event;
      if (textField != null && !keyEvent.isComposing) {
        stage.dispatchKeyboardEventWithCapture(
          createKeyboardEvent(FlashKeyboardEvent.KEY_UP, keyEvent, isMac),
          textField,
        );
      }
      if (keyEvent.key === "Enter") {
        enterSentByKeydown = false;
      }
    });
    editor.addEventListener("blur", dismiss);
    document.body.appendChild(editor);
  }, "createEditor");
  let activate = __name((clientX, clientY) => {
    let boundingClientRect = canvas.getBoundingClientRect();
    let hitTextField = findTextFieldAtPoint(
      ((clientX - boundingClientRect.left) * stage.stageWidth) / boundingClientRect.width,
      ((clientY - boundingClientRect.top) * stage.stageHeight) / boundingClientRect.height,
    );
    return hitTextField == null || !visible(hitTextField)
      ? (dismiss(), false)
      : ((hitTextField !== textField || editor == null) &&
          (dismiss(), (stage.focus = hitTextField), (textField = hitTextField), createEditor(hitTextField)),
        sync(),
        editor?.focus({ preventScroll: true }),
        active());
  }, "activate");
  let pointerUp = __name((event) => {
    if (!isActivationSuppressed() && (event.pointerType === "touch" || event.pointerType === "pen")) {
      activate(event.clientX, event.clientY);
    }
  }, "pointerUp");
  let touchEnd = __name((event) => {
    if (isActivationSuppressed()) {
      event.preventDefault();
      return;
    }
    let touch = event.changedTouches[0];
    if (touch != null && activate(touch.clientX, touch.clientY)) {
      event.preventDefault();
    }
  }, "touchEnd");
  let focusChanged = __name(() => {
    sync();
  }, "focusChanged");
  let dispose = __name(() => {
    dismiss();
    canvas.removeEventListener("pointerup", pointerUp);
    canvas.removeEventListener("touchend", touchEnd);
    stage.removeEventListener(FlashFocusEvent.FOCUS_IN, focusChanged);
    stage.removeEventListener(FlashFocusEvent.FOCUS_OUT, focusChanged);
    document.removeEventListener("selectionchange", readSelection);
    visualViewport?.removeEventListener("resize", position);
    visualViewport?.removeEventListener("scroll", position);
    window.removeEventListener("pagehide", dispose);
  }, "dispose");
  canvas.addEventListener("pointerup", pointerUp);
  canvas.addEventListener("touchend", touchEnd, { passive: false });
  stage.addEventListener(FlashFocusEvent.FOCUS_IN, focusChanged);
  stage.addEventListener(FlashFocusEvent.FOCUS_OUT, focusChanged);
  document.addEventListener("selectionchange", readSelection);
  visualViewport?.addEventListener("resize", position);
  visualViewport?.addEventListener("scroll", position);
  window.addEventListener("pagehide", dispose, { once: true });
  return {
    get active() {
      return active();
    },
    sync,
    dispose,
  };
}
__name(installMobileTextInputBridge, "installMobileTextInputBridge");
