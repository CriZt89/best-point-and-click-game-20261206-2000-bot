// Characters drawn by silhouette first: Wren in a yellow raincoat,
// Bram broad in oilskin green. Both idle-breathe and Wren walks with
// a leg swing toward wherever the player clicked.

export function drawWren(ctx, x, groundY, facing, walkPhase, carrying) {
  const bob = walkPhase > 0 ? Math.abs(Math.sin(walkPhase)) * 5 : Math.sin(performance.now() / 700) * 1.6;
  const y = groundY - bob;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(facing, 1);
  // shadow
  ctx.fillStyle = "rgba(10,12,24,0.35)";
  ctx.beginPath(); ctx.ellipse(0, 4, 34, 8, 0, 0, Math.PI * 2); ctx.fill();
  // legs + boots
  const swing = walkPhase > 0 ? Math.sin(walkPhase) * 16 : 0;
  ctx.strokeStyle = "#33384e"; ctx.lineWidth = 13; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(-6, -62); ctx.lineTo(-6 + swing, -8); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(8, -62); ctx.lineTo(8 - swing, -8); ctx.stroke();
  ctx.fillStyle = "#22222c";
  ctx.fillRect(-16 + swing, -14, 24, 11);
  ctx.fillRect(-2 - swing, -14, 24, 11);
  // yellow raincoat, the readable silhouette
  ctx.fillStyle = "#f2b63c";
  ctx.beginPath();
  ctx.moveTo(-26, -58); ctx.quadraticCurveTo(-32, -128, -14, -152);
  ctx.lineTo(18, -152); ctx.quadraticCurveTo(34, -122, 28, -58);
  ctx.quadraticCurveTo(0, -48, -26, -58);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#d99a26"; ctx.fillRect(-3, -152, 6, 98);
  ctx.fillStyle = "#8a5a1c";
  for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(9, -132 + i * 26, 3.4, 0, Math.PI * 2); ctx.fill(); }
  // arm, swinging or holding the lantern up
  ctx.strokeStyle = "#e8a82e"; ctx.lineWidth = 12;
  ctx.beginPath();
  if (carrying) { ctx.moveTo(16, -140); ctx.lineTo(46, -112); }
  else { ctx.moveTo(16, -140); ctx.lineTo(26 - swing * 0.6, -84); }
  ctx.stroke();
  ctx.fillStyle = "#e8b48c";
  ctx.beginPath(); ctx.arc(carrying ? 48 : 27 - swing * 0.6, carrying ? -110 : -80, 8, 0, Math.PI * 2); ctx.fill();
  // head, bobble hat, scarf
  ctx.fillStyle = "#e8b48c";
  ctx.beginPath(); ctx.arc(3, -172, 21, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#b84a3c";
  ctx.beginPath(); ctx.arc(1, -182, 22, Math.PI, Math.PI * 2); ctx.fill();
  ctx.fillRect(-21, -186, 46, 9);
  ctx.beginPath(); ctx.arc(1, -206, 8, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#3b7d8a"; ctx.fillRect(-16, -156, 40, 13);
  ctx.fillRect(-20, -146, 12, 30);
  // eye + cheek
  ctx.fillStyle = "#26262e";
  ctx.beginPath(); ctx.arc(13, -172, 2.8, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "rgba(232,130,110,0.55)";
  ctx.beginPath(); ctx.arc(16, -162, 5, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

export function drawBram(ctx, x, groundY, state, t) {
  const breathe = Math.sin(t * 1.7) * 2;
  ctx.save();
  ctx.translate(x, groundY);
  ctx.fillStyle = "rgba(10,12,24,0.35)";
  ctx.beginPath(); ctx.ellipse(0, 4, 42, 9, 0, 0, Math.PI * 2); ctx.fill();
  // boots + trousers
  ctx.fillStyle = "#2e3448"; ctx.fillRect(-26, -70, 20, 62); ctx.fillRect(8, -70, 20, 62);
  ctx.fillStyle = "#1c1c22"; ctx.fillRect(-32, -14, 30, 12); ctx.fillRect(4, -14, 30, 12);
  // broad oilskin coat
  ctx.fillStyle = "#3f6e57";
  ctx.beginPath();
  ctx.moveTo(-42, -64); ctx.quadraticCurveTo(-48, -150 + breathe, -24, -168 + breathe);
  ctx.lineTo(28, -168 + breathe); ctx.quadraticCurveTo(50, -146 + breathe, 44, -64);
  ctx.quadraticCurveTo(0, -52, -42, -64);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#335c48"; ctx.fillRect(-4, -168 + breathe, 8, 108);
  // arms: folded until the lantern is lit, then one hand out for it
  ctx.strokeStyle = "#38634e"; ctx.lineWidth = 15; ctx.lineCap = "round";
  if (state.flags.lanternLit && !state.flags.gaveLantern) {
    ctx.beginPath(); ctx.moveTo(-30, -148); ctx.lineTo(-64, -104); ctx.stroke();
    ctx.fillStyle = "#d89a72";
    ctx.beginPath(); ctx.arc(-66, -100, 9, 0, Math.PI * 2); ctx.fill();
  } else {
    ctx.beginPath(); ctx.moveTo(-34, -146); ctx.lineTo(24, -104); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(36, -146); ctx.lineTo(-22, -100); ctx.stroke();
  }
  // head, beard, sou'wester hat
  ctx.fillStyle = "#d89a72";
  ctx.beginPath(); ctx.arc(2, -192 + breathe, 24, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#cfc8bc";
  ctx.beginPath();
  ctx.moveTo(-20, -186 + breathe); ctx.quadraticCurveTo(0, -138 + breathe, 24, -186 + breathe);
  ctx.quadraticCurveTo(2, -168 + breathe, -20, -186 + breathe);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#c9a83c";
  ctx.beginPath(); ctx.ellipse(2, -210 + breathe, 44, 12, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(2, -212 + breathe, 25, Math.PI, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#26262e";
  ctx.beginPath(); ctx.arc(-8, -194 + breathe, 3, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(12, -194 + breathe, 3, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}
