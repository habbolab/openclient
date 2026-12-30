function renderAvatarHead(avatarRenderer, figureContainer, direction, onHeadImage) {
  let avatarImage = avatarRenderer.createAvatarImage(figureContainer.getFigureString(), AvatarScaleType.LARGE);
  if (avatarImage)
    try {
      if (avatarImage.isPlaceholder() || avatarImage.isBlocked()) return;
      avatarImage.setDirection(AvatarSetType.FULL, direction);
      avatarImage.initActionAppends();
      avatarImage.appendAction(AvatarAction.GESTURE, AvatarAction.GESTURE_SMILE);
      avatarImage.endActionAppends();
      let croppedImage = avatarImage.getCroppedImage(AvatarSetType.HEAD);
      if (croppedImage)
        try {
          onHeadImage(croppedImage);
        } finally {
          croppedImage.dispose();
        }
    } finally {
      avatarImage.dispose();
    }
}
__name(renderAvatarHead, "renderAvatarHead");
