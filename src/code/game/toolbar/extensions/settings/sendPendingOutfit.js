function sendPendingOutfit(avatarId, connection) {
  let outfit = pendingOutfitsByAvatarId.get(avatarId);
  if (!outfit) return;
  let updateFigureDataMessageComposer = new UpdateFigureDataMessageComposer(outfit.figure, outfit.gender.toLowerCase());
  try {
    if (connection.send(updateFigureDataMessageComposer)) {
      pendingOutfitsByAvatarId.delete(avatarId);
    }
  } finally {
    updateFigureDataMessageComposer.dispose();
  }
}
__name(sendPendingOutfit, "sendPendingOutfit");
