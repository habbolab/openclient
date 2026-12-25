var pendingOutfitsByAvatarId = new Map();
function rememberPendingOutfit(avatarId, outfit) {
  pendingOutfitsByAvatarId.set(avatarId, outfit);
}
__name(rememberPendingOutfit, "rememberPendingOutfit");
