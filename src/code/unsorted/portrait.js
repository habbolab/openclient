function portrait(headBitmap, baseColor, tinted = false) {
  let colorBoundsRect = headBitmap.getColorBoundsRect(4278190080, 0, false);
  let { width, height } = colorBoundsRect;
  let vector = headBitmap.getVector(colorBoundsRect);
  let stars = [];
  for (let headBitmap = 0; headBitmap < vector.length; headBitmap++) {
    let pixel = vector[headBitmap];
    if (pixel >>> 24 < 128) continue;
    let column = headBitmap % width;
    let row = Math.floor(headBitmap / width);
    let isEdge =
      column === 0 ||
      column === width - 1 ||
      !(vector[headBitmap - 1] >>> 24) ||
      !(vector[headBitmap + 1] >>> 24) ||
      !(vector[headBitmap - width] >>> 24) ||
      !(vector[headBitmap + width] >>> 24);
    let red = (pixel >>> 16) & 255;
    let green = (pixel >>> 8) & 255;
    let blue = pixel & 255;
    let luminance = (red * 0.3 + green * 0.6 + blue * 0.1) / 255;
    if (luminance < 0.035 && !isEdge) continue;
    let color = baseColor;
    if (luminance >= 0.035) {
      if (tinted && blue > red + 28 && blue > green + 10) {
        color = luminance > 0.5 ? "#61d8ff" : "#7189ff";
      } else {
        if (tinted && blue > red + 10 && green > red + 30) {
          color = "#3fffd4";
        } else {
          if (tinted && green > blue + 20 && green > red + 13) {
            color = "#5bf78c";
          } else {
            if (tinted && red > green + 45 && blue > green + 16) {
              color = "#ff70c2";
            } else {
              if (green > red && green > blue + 50) {
                color = luminance > 0.6 ? "#dcff39" : "#80da17";
              } else {
                if (blue > green + 25 && red > green + 25) {
                  color = red > blue ? "#fe5a9e" : "#986dff";
                } else {
                  if (red > green * 3) {
                    color = "#ff3153";
                  } else {
                    if (red - blue < 17) {
                      color = luminance > 0.72 ? "#d9fff8" : luminance > 0.33 ? "#63daff" : "#5886fe";
                    } else {
                      if (tinted && luminance < 0.24) {
                        color = "#cc6554";
                      } else {
                        if (tinted && luminance < 0.4) {
                          color = "#ff8053";
                        } else {
                          color = luminance > 0.74 ? "#ffdb9c" : luminance > 0.4 ? "#ff923e" : "#e35b28";
                        }
                      }
                    }
                  }
                }
              }
            }
          }
        }
      }
    }
    stars.push({
      x: (column - (width - 1) / 2) / height,
      y: (row - (height - 1) / 2) / height,
      color,
      brightness: luminance < 0.035 ? 0.72 : 0.31 + 0.69 * luminance,
    });
  }
  return { stars, height, width };
}
__name(portrait, "portrait");
