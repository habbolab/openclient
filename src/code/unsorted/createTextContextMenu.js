function createTextContextMenu(inputElement, stage) {
  let ownerDocument = inputElement.ownerDocument;
  let element = ownerDocument.createElement("style");
  element.textContent = __NGr;
  ownerDocument.head.append(element);
  let menuCounter = 0;
  return (mouseEvent, textField) => {
    let element = ownerDocument.createElement("div");
    if (typeof element.showPopover != "function") return false;
    let menuId = ++menuCounter;
    element.className = "text-context-menu";
    element.popover = "auto";
    element.setAttribute("role", "menu");
    element.setAttribute("aria-label", "Text editing");
    inputElement.focus({ preventScroll: true });
    stage.focus = textField;
    let clipboard = ownerDocument.defaultView?.navigator.clipboard;
    let canEdit = textField.canEditSelection();
    let text = textField.text;
    let selectionBeginIndex = textField.selectionBeginIndex;
    let selectionEndIndex = textField.selectionEndIndex;
    let hasSelection = selectionBeginIndex !== selectionEndIndex;
    let canCopy = hasSelection && !textField.displayAsPassword && clipboard != null;
    let actionRunning = false;
    let invalidated = false;
    let dismiss = __name(() => {
      if (element.matches(":popover-open")) {
        element.hidePopover();
      }
    }, "dismiss");
    let stopWatchingField = __name(() => {
      textField.removeEventListener(FlashFocusEvent.FOCUS_OUT, invalidate);
      textField.removeEventListener(FlashEvent.REMOVED_FROM_STAGE, invalidate);
    }, "stopWatchingField");
    let invalidate = __name(() => {
      invalidated = true;
      stopWatchingField();
      dismiss();
    }, "invalidate");
    let isCurrent = __name(
      () =>
        !invalidated &&
        menuCounter === menuId &&
        textField.stage === stage &&
        stage.focus === textField &&
        textField.replaceRangeWithText() &&
        textField.text === text &&
        textField.selectionBeginIndex === selectionBeginIndex &&
        textField.selectionEndIndex === selectionEndIndex,
      "isCurrent",
    );
    let removeSelection = __name(() => {
      if (isCurrent()) {
        textField._r48648951991421(selectionBeginIndex, selectionEndIndex, "");
      }
    }, "removeSelection");
    let copySelection = __name(() => clipboard.writeText(text.slice(selectionBeginIndex, selectionEndIndex)), "copy");
    let addAction = __name((label, enabled, action) => {
      let element2 = ownerDocument.createElement("button");
      element2.type = "button";
      element2.setAttribute("role", "menuitem");
      element2.textContent = label;
      element2.disabled = !enabled;
      element2.tabIndex = -1;
      element2.onclick = async () => {
        if (!actionRunning && (dismiss(), !!isCurrent())) {
          actionRunning = true;
          try {
            await action();
          } catch {
          } finally {
            actionRunning = false;
            stopWatchingField();
          }
        }
      };
      element.append(element2);
    }, "addAction");
    addAction("Cut", canEdit && canCopy, async () => {
      await copySelection();
      removeSelection();
    });
    addAction("Copy", canCopy, copySelection);
    addAction("Paste", canEdit && clipboard != null, async () => {
      let clipboardText = await clipboard.readText();
      if (clipboardText && isCurrent()) {
        textField._r48648951991421(selectionBeginIndex, selectionEndIndex, clipboardText);
      }
    });
    addAction("Delete", canEdit && hasSelection, removeSelection);
    addAction("Select All", text.length > 0, () => textField.setSelection(0, text.length));
    let buttons = Array.from(element.querySelectorAll("button:enabled"));
    element.addEventListener("keydown", (keyEvent) => {
      let index = buttons.indexOf(ownerDocument.activeElement);
      switch (keyEvent.key) {
        case "ArrowDown":
          buttons[(index + 1) % buttons.length]?.focus();
          break;
        case "ArrowUp":
          buttons[(index + buttons.length - 1) % buttons.length]?.focus();
          break;
        case "Home":
          buttons[0]?.focus();
          break;
        case "End":
          buttons.at(-1)?.focus();
          break;
        default:
          return;
      }
      keyEvent.preventDefault();
    });
    element.addEventListener("contextmenu", (contextEvent) => contextEvent.preventDefault());
    textField.addEventListener(FlashFocusEvent.FOCUS_OUT, invalidate);
    textField.addEventListener(FlashEvent.REMOVED_FROM_STAGE, invalidate);
    ownerDocument.defaultView?.addEventListener("blur", dismiss);
    element.addEventListener("toggle", () => {
      if (!element.matches(":popover-open")) {
        if (!actionRunning) {
          stopWatchingField();
        }
        ownerDocument.defaultView?.removeEventListener("blur", dismiss);
        element.remove();
      }
    });
    ownerDocument.body.append(element);
    element.showPopover();
    element.style.left = `${Math.max(0, Math.min(mouseEvent.clientX, ownerDocument.documentElement.clientWidth - element.offsetWidth))}px`;
    element.style.top = `${Math.max(0, Math.min(mouseEvent.clientY, ownerDocument.documentElement.clientHeight - element.offsetHeight))}px`;
    buttons[0]?.focus();
    return true;
  };
}
__name(createTextContextMenu, "createTextContextMenu");
