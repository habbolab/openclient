var avatarContextMenuCollapsedKey = "habbo.avatarContextMenu.collapsed";
var avatarContextMenuCollapsed;
var avatarContextMenuSettings = {
  get collapsed() {
    if (avatarContextMenuCollapsed == null)
      try {
        avatarContextMenuCollapsed = globalThis.localStorage?.getItem(avatarContextMenuCollapsedKey) === "true";
      } catch {
        avatarContextMenuCollapsed = false;
      }
    return avatarContextMenuCollapsed;
  },
  set collapsed(collapsed) {
    avatarContextMenuCollapsed = collapsed;
    try {
      globalThis.localStorage?.setItem(avatarContextMenuCollapsedKey, String(collapsed));
    } catch {}
  },
};
