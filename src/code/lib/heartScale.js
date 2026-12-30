var heartScale = 2.15;
function heart() {
  let points = [];
  for (let gridY = -22; gridY <= 22; gridY++)
    for (let j = -25; j <= 25; j++) {
      let heartX = j / 20;
      let heartY = -gridY / 19 + 0.13;
      let shape = (heartX * heartX + heartY * heartY - 1) ** 3 - heartX * heartX * heartY ** 3;
      if (shape > 0) continue;
      let highlightDistance = (heartX + 0.56) ** 2 + (heartY - 0.74) ** 2 * 1.5;
      let color =
        highlightDistance < 0.033
          ? "#fff4ea"
          : highlightDistance < 0.095
            ? "#ffabb1"
            : shape > -0.034
              ? "#ff234d"
              : heartY > 0.6
                ? "#ff4975"
                : heartY > -0.28
                  ? "#ff234d"
                  : "#eb1654";
      points.push({ x: j * heartScale, y: gridY * heartScale, color, opacity: 1 });
    }
  return points;
}
__name(heart, "heart");
