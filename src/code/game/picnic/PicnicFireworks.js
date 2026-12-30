var PicnicFireworks = class {
  constructor(particlePool, config, portraitSource, crowd = null) {
    this._particlePool = particlePool;
    this._crowd = crowd;
    this._portraits = portraitSource ? loadPortraits(portraitSource) : null;
    this._australia = config.australia;
  }
  static {
    __name(this, "PicnicFireworks");
  }
  _portraits;
  _australia;
  get hasFaces() {
    return this._crowd != null || this._portraits != null;
  }
  draw(canvas, showTime, launchPoints, crowdPositions) {
    if (this._crowd) {
      this._crowd.resetVisible();
      if (showTime >= 30) {
        this.drawCrowdFinale(canvas, showTime, launchPoints, crowdPositions, this._crowd);
      }
      return;
    }
    if (!(showTime < 9 || (showTime > 14.5 && showTime < 27))) {
      if (showTime >= 27 && showTime < 30) {
        this.drawCountdownSparks(canvas, showTime, findLaunchPoint(launchPoints, -1, canvas.width), -1);
        this.drawCountdownSparks(canvas, showTime, findLaunchPoint(launchPoints, 1, canvas.width), 1);
      }
      for (let [startTime, sideOffset, burstY, burstRadius, baseColor, seed, style] of fireworkSchedule) {
        if (this._portraits && startTime > 32) continue;
        let elapsed = showTime - startTime;
        if (elapsed < -0.79 || elapsed > (style === "willow" ? 3.25 : 2.45)) continue;
        let side = Math.sign(sideOffset);
        let alternatingSide = Math.floor(startTime) % 2 ? -1 : 1;
        let color =
          this._australia && startTime >= 30 ? (side === alternatingSide ? "#51ffc0" : colorAmber) : baseColor;
        let launchPoint = findLaunchPoint(launchPoints, side, canvas.width);
        let isFinale = startTime >= 30;
        let sideInset = isFinale ? 124 * canvas.layoutScale : 60;
        let spread = Math.min(canvas.width / 2, 278) - sideInset;
        let burstX = 240 + side * sideInset + sideOffset * spread;
        if (elapsed < 0) {
          this.launch(canvas, elapsed, launchPoint, burstX, burstY, color, isFinale);
        } else {
          this.burst(
            canvas,
            elapsed,
            burstX,
            burstY,
            Math.min(burstRadius, spread * 0.78),
            color,
            seed,
            isFinale,
            style,
          );
        }
      }
      if (!(!this._portraits || showTime < 33))
        for (let {
          side: portraitSide,
          at: portraitStart,
          color: portraitColor,
          height: portraitHeight,
          stars: portraitStars,
        } of this._portraits) {
          let portraitElapsed = showTime - portraitStart;
          if (portraitElapsed < -0.79) continue;
          let portraitX = 240 + portraitSide * Math.min(139, canvas.width * 0.314);
          let portraitY = portraitSide ? 62 : 60;
          let portraitSize = Math.min(portraitSide ? 82 : 94, canvas.width * 0.245);
          if (portraitElapsed < 0) {
            this.launch(
              canvas,
              portraitElapsed,
              findLaunchPoint(launchPoints, portraitSide, canvas.width),
              portraitX,
              portraitY,
              portraitColor,
              false,
            );
            continue;
          }
          this.burst(
            canvas,
            portraitElapsed,
            portraitX,
            portraitY,
            portraitSize * 0.89,
            portraitColor,
            331 + portraitSide * 251,
            false,
            "portrait",
          );
          for (let i = 0; i < portraitStars.length; i++) {
            let star = portraitStars[i];
            let particle = this._particlePool[i % this._particlePool.length];
            let starTime = portraitElapsed - particle.delay * 0.07;
            if (starTime <= 0) continue;
            let spreadProgress = 1 - Math.exp(-starTime * 5.3);
            let gatherProgress = smoothstep(showTime, 36.12 + 0.97 * particle.delay, 39.15 + 0.69 * particle.size);
            let crowdMember = crowdPositions.length ? crowdPositions[i % crowdPositions.length] : void 0;
            let starScale = portraitSize / portraitHeight;
            let scatterDistance =
              14 * spreadProgress * (1 - spreadProgress) +
              starScale * 0.21 * particle.size +
              66 * gatherProgress * (1 - gatherProgress);
            let formedX = portraitX + star.x * portraitSize * spreadProgress;
            let formedY = portraitY + star.y * portraitSize * spreadProgress + 2.7 * starTime * (starTime - 1.45);
            let emberX = lerp(formedX, crowdMember?.x ?? 240, gatherProgress) + scatterDistance * particle.angleCos;
            let emberY = lerp(formedY, crowdMember?.footY ?? 214, gatherProgress) + scatterDistance * particle.angleSin;
            let twinkle = 0.82 + 0.18 * Math.sin(particle.angle + starTime * (7 + particle.size * 5));
            let emberAlpha = star.brightness * twinkle * (1 - gatherProgress) * smoothstep(starTime, 0, 0.26);
            let emberSize = starScale * (0.44 + 0.13 * particle.radius);
            canvas.ember(emberX, emberY, gatherProgress > 0.24 ? colorAmber : star.color, emberSize, emberAlpha);
            if (i % 5 === 0) {
              let trailPhase = (starTime + particle.delay) % 0.88;
              let trailDistance = Math.min(starTime, trailPhase) * (1 - spreadProgress) * portraitSize;
              let trailOffsetX = trailPhase * 3 * particle.angleCos - star.x * trailDistance;
              let trailOffsetY = trailPhase * trailPhase * (18 + 21 * particle.drift) - star.y * trailDistance;
              canvas.ember(
                emberX + trailOffsetX,
                emberY + trailOffsetY,
                portraitColor,
                0.85,
                emberAlpha * (1 - trailPhase),
              );
              canvas.ember(
                emberX + trailOffsetX * 0.94,
                emberY + trailOffsetY * 0.85,
                colorAmber,
                0.63,
                emberAlpha * (1 - trailPhase) * 0.69,
              );
            }
            if (i % 41 === 0 && particle.size > 0.45) {
              canvas.sparkle(emberX, emberY, 3.7, emberAlpha * twinkle ** 12);
            }
          }
        }
    }
  }
  drawCrowdFinale(canvas, showTime, launchPoints, crowdPositions, crowd) {
    let finaleTime = showTime - 30;
    let halfWidth = Math.min(244, canvas.width * 0.5);
    for (let side of [-1, 1]) {
      let sideColor = side < 0 ? "#51ffc0" : "#ffcb36";
      let burstX = 240 + side * halfWidth * 0.76;
      if (finaleTime < 3) {
        this.burst(canvas, finaleTime, burstX, 47, halfWidth * 0.3, sideColor, side < 0 ? 161 : 516, true);
        if (finaleTime < 0.6) {
          this.launch(
            canvas,
            (finaleTime / 0.6 - 1) * 0.79,
            findLaunchPoint(launchPoints, side, canvas.width),
            burstX,
            88,
            colorAmber,
            true,
          );
        } else {
          this.burst(canvas, finaleTime - 0.6, burstX, 88, halfWidth * 0.23, "#84f9fb", side < 0 ? 454 : 610, true);
        }
      }
      if (crowd._fireworkSlots.length < 10)
        for (let i = 0; i < 10; i++) {
          let willowTime = finaleTime - 2.5 - i * 2.5 - (side > 0 ? 0.7 : 0);
          if (willowTime < -0.5) break;
          let willowY = 44 + ((i * 17) % 46);
          if (willowTime < 0) {
            this.launch(
              canvas,
              (willowTime * 0.79) / 0.5,
              findLaunchPoint(launchPoints, side, canvas.width),
              burstX,
              willowY,
              sideColor,
              false,
            );
          } else {
            this.burst(
              canvas,
              willowTime,
              burstX,
              willowY,
              halfWidth * 0.24,
              sideColor,
              180 + i * 101 + side,
              false,
              "willow",
            );
          }
        }
    }
    for (let fireworkSlot of crowd._fireworkSlots) {
      let slotElapsed = showTime - fireworkSlot.at;
      if (slotElapsed < -0.5) break;
      if (!(slotElapsed >= fireworkSlot.interval + 0.45)) {
        this.drawCrowdFirework(canvas, fireworkSlot, slotElapsed, launchPoints, crowd);
      }
    }
    for (let i = -2; i <= 2; i++) {
      let rocketTime = finaleTime - 27.55 - Math.abs(i) * 0.13;
      if (rocketTime < -0.6) continue;
      let rocketX = 240 + i * halfWidth * 0.366;
      let rocketY = 33 + Math.abs(i) * 15;
      if (rocketTime < 0) {
        this.launch(
          canvas,
          (rocketTime * 0.79) / 0.6,
          findLaunchPoint(launchPoints, Math.sign(i), canvas.width),
          rocketX,
          rocketY,
          colorAmber,
          false,
        );
      } else {
        this.burst(
          canvas,
          rocketTime,
          rocketX,
          rocketY,
          62,
          i % 2 ? "#51ffc0" : "#ffcb36",
          700 + 110 * i,
          false,
          "willow",
        );
      }
    }
    if (!(finaleTime < 27.6))
      for (let i = 0; i < 520; i++) {
        let particle = this._particlePool[i];
        let gatherProgress = smoothstep(finaleTime, 27.6 + particle.delay * 0.66, 29.24 + particle.size * 0.64);
        if (gatherProgress <= 0 || gatherProgress >= 1) continue;
        let crowdMember = crowdPositions[i % crowdPositions.length];
        let emberX = lerp(240 + halfWidth * particle.angleCos * particle.radius, crowdMember?.x ?? 240, gatherProgress);
        let emberY = lerp(44 + 31 * particle.angleSin, crowdMember?.footY ?? 214, gatherProgress * gatherProgress);
        canvas.ember(
          emberX,
          emberY,
          i % 4 ? colorAmber : colorCream,
          0.9 + particle.size * 0.6,
          Math.sin(Math.PI * gatherProgress),
        );
      }
  }
  drawCrowdFirework(canvas, slot, elapsed, launchPoints, crowd) {
    let { columns, lane, wave, interval, color } = slot;
    let cellWidth = Math.min(canvas.width * 0.96, 472, columns * 123) / columns;
    let laneOffset = (lane + 0.5 - columns / 2) * cellWidth;
    let burstX = 240 + laneOffset;
    let burstY = 62 + Math.cos(wave * 1.77 + lane * 1.92) * 10;
    if (elapsed < 0) {
      this.launch(
        canvas,
        (elapsed * 0.79) / 0.5,
        findLaunchPoint(launchPoints, Math.sign(laneOffset), canvas.width),
        burstX,
        burstY,
        color,
        false,
      );
      return;
    }
    let face = crowd.showFace(slot);
    let seed = 43 + ((wave * 97 + lane * 151) % 1200);
    let burstRadius = Math.min(59, cellWidth * 0.5);
    if (!face) {
      this.burst(canvas, (elapsed * 2.4) / interval, burstX, burstY, burstRadius, color, seed, false, "willow");
      return;
    }
    let { width: faceWidth, height: faceHeight, stars: faceStars } = face;
    let faceSize = Math.min(83, (cellWidth * 0.84 * faceHeight) / faceWidth);
    let starScale = faceSize / faceHeight;
    let portraitDuration = Math.min(1, interval / 1.25);
    this.burst(
      canvas,
      (elapsed * 2.25) / portraitDuration,
      burstX,
      burstY,
      burstRadius,
      color,
      seed,
      false,
      "portrait",
    );
    for (let i = 0; i < faceStars.length; i++) {
      let star = faceStars[i];
      let particle = this._particlePool[(seed + i) % this._particlePool.length];
      let formTime = elapsed / portraitDuration - particle.delay * 0.025;
      if (formTime <= 0) continue;
      let fallTime = Math.max(0, (elapsed - interval) / portraitDuration + 0.46 - 0.24 * particle.delay);
      if (fallTime >= 0.69) continue;
      let formProgress = 1 - Math.exp(-formTime * 15);
      let fallSquared = fallTime * fallTime;
      let offsetX = star.x * faceSize * formProgress + particle.angleCos * (starScale * 0.08 + 25 * fallTime);
      let offsetY =
        star.y * faceSize * formProgress + particle.angleSin * 12 * fallTime + fallSquared * (65 + 96 * particle.size);
      let twinkle = (0.86 + 0.14 * Math.cos(particle.angle + formTime * 9)) * (1 - smoothstep(fallTime, 0.02, 0.58));
      let emberAlpha = (0.25 + 0.75 * star.brightness) * twinkle * smoothstep(formTime, 0, 0.13);
      canvas.ember(
        burstX + offsetX,
        burstY + offsetY,
        fallTime > 0.17 ? color : star.color,
        starScale * (0.45 + 0.09 * particle.radius),
        emberAlpha,
      );
      if (i % 7 === 0 && fallTime > 0.06) {
        canvas.ember(burstX + offsetX, burstY + offsetY - 14 * fallTime, colorAmber, 0.82, emberAlpha * 0.58);
      }
      if (i % 83 === 0) {
        canvas.sparkle(burstX + offsetX, burstY + offsetY, 3.2, emberAlpha * twinkle ** 16);
      }
    }
  }
  drawCountdownSparks(canvas, showTime, launchPoint, side) {
    let countdownStep = Math.floor(showTime) - 27;
    let secondFraction = showTime % 1;
    let widthScale = Math.min(1, (canvas.width - 256) / 210);
    let fade = 1 - smoothstep(secondFraction, 0.55, 0.98);
    for (let i = -countdownStep; i <= countdownStep; i++) {
      let targetX = 240 + side * (104 + widthScale * (29 + 36 * i));
      for (let j = 0; j < 68; j++) {
        let sparkTime = secondFraction - j * 0.009;
        if (sparkTime <= 0) break;
        let particle = this._particlePool[(i + 2) * 68 + j];
        let progress = 1 - Math.exp(-sparkTime * 3.8);
        let sparkX = lerp(launchPoint.x, targetX, progress) + j * particle.angleSin * 0.057;
        let sparkY =
          lerp(launchPoint.y, 53 - countdownStep * 14 + Math.abs(i) * 16, progress) +
          32 * sparkTime * sparkTime +
          j * particle.angleCos * 0.08;
        let alpha = (1 - j / 68) * fade;
        canvas.ember(sparkX, sparkY, j < 6 ? colorCream : colorAmber, 1.21 - 0.69 * particle.size, alpha);
        if (j === 0) {
          canvas.sparkle(sparkX, sparkY, 4, alpha);
        }
      }
    }
  }
  launch(canvas, elapsed, launchPoint, targetX, targetY, color, isFinale) {
    for (let i = 0; i < 31; i++) {
      let progress = 1 + elapsed / 0.79 - i * 0.014;
      if (progress <= 0) break;
      let trailX =
        lerp(launchPoint.x, targetX, progress) + Math.sign(targetX - 240) * 17 * Math.sin(Math.PI * progress);
      let trailY = lerp(launchPoint.y, targetY, 1 - (1 - progress) ** 1.62);
      let clearance = isFinale ? canvas.titleClearance(trailX, trailY) : 1;
      canvas.ember(trailX, trailY, i > 8 ? color : colorPaleYellow, 1.48 - i * 0.036, clearance * (1 - i / 31));
      if (!i) {
        canvas.sparkle(trailX, trailY, 4, clearance);
      }
    }
  }
  burst(canvas, elapsed, centerX, centerY, radius, color, poolOffset, avoidTitle, style) {
    if (elapsed > 3.25) return;
    let isWillow = style === "willow";
    let isPortrait = style === "portrait";
    let flash = 1 - smoothstep(elapsed, 0.05, 0.56);
    canvas.halo(centerX, centerY, radius * 1.3, color, 0.14 * (1 - smoothstep(elapsed, 0.62, 2.44)) + 0.18 * flash);
    canvas.halo(centerX, centerY, radius * 0.47, colorPaleYellow, 0.28 * flash);
    canvas.halo(centerX, 184, 111, color, 0.24 * (1 - smoothstep(elapsed, 0, 1.55)));
    let rayCount = isWillow ? 36 : isPortrait ? 54 : 86;
    for (let i = 0; i < rayCount; i++) {
      let particle = this._particlePool[poolOffset + i];
      let fade = isWillow
        ? 1 - smoothstep(elapsed, 1.77 + particle.delay * 0.85, 3.25)
        : 1 - smoothstep(elapsed, 0.56 + particle.delay * 0.64, 1.55 + particle.size * 0.9);
      if (fade < 0.01) continue;
      let angle = (tau * i) / rayCount + particle.drift * 0.05;
      let reach = radius * (isPortrait ? 0.9 + 0.21 * particle.radius : 0.43 + 0.75 * particle.radius);
      let velocityX = Math.cos(angle) * reach;
      let velocityY = Math.sin(angle) * reach * (isWillow ? 0.62 : 0.94);
      let trailLength = isWillow ? 22 : 6;
      for (let j = 0; j < trailLength; j++) {
        let trailTime = elapsed - j * (isWillow ? 0.035 : 0.041);
        if (trailTime < 0) break;
        let travel = 1 - Math.exp(-trailTime * (isWillow ? 1.5 : isPortrait ? 3.6 : 2.12));
        let emberX = centerX + velocityX * travel;
        let emberY = centerY + velocityY * travel + (isWillow ? 18 : 10) * trailTime * trailTime;
        let emberAlpha =
          (avoidTitle ? canvas.titleClearance(emberX, emberY) : 1) *
          fade *
          (1 - j / trailLength) *
          (1 - smoothstep(emberY, 145, 190));
        if (emberAlpha < 0.01) continue;
        let flicker = isWillow ? 0.7 + 0.3 * Math.cos(22 * trailTime + particle.angle) : 1;
        canvas.ember(
          emberX,
          emberY,
          j === 0 && particle.delay > 0.43 ? colorCream : color,
          j === 0 ? 1.14 : 0.77,
          emberAlpha * flicker,
        );
      }
    }
  }
};
