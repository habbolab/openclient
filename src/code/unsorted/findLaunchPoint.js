function findLaunchPoint(buildings, direction, maxWidth) {
  let imageName = direction < 0 ? "picnic_c.png" : direction > 0 ? "picnic_a.png" : "picnic_b.png";
  let building = buildings.find((candidate) => candidate.name === imageName);
  if (building) {
    let launchX = building.x + (direction < 0 ? 366 : direction > 0 ? 444 : 365) * building.scale;
    let launchY = building.y + (direction < 0 ? 93 : direction > 0 ? 263 : 31) * building.scale;
    if (Math.abs(launchX - 240) < maxWidth / 2 && launchY > 115 && launchY < 294) return { x: launchX, y: launchY };
  }
  return { x: 240 + 105 * direction, y: direction === 0 ? 123 : 145 };
}
__name(findLaunchPoint, "findLaunchPoint");
