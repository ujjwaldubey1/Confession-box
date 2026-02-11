/**
 * Generate NFT art using Canvas (no AI, free).
 * Rarity based on date; certificate-style image.
 */
export function calculateRarity(date) {
  const d = new Date(date);
  const month = d.getMonth() + 1;
  const day = d.getDate();
  const dayOfWeek = d.getDay();
  const year = d.getFullYear();

  if (month === 2 && day === 14 && year % 4 === 0) {
    return { tier: 'MYTHIC', colors: ['#9C27B0', '#E91E63', '#3F51B5'], description: 'Once in 4 Years' };
  }
  if ((month === 2 && day === 14) || (month === 12 && day === 25)) {
    return { tier: 'LEGENDARY', colors: ['#FFD700', '#FF1744', '#FF4081'], description: 'Special Holiday' };
  }
  if (month === 2 || (month === 1 && day === 1)) {
    return { tier: 'EPIC', colors: ['#FF5722', '#FF9800', '#FFC107'], description: 'Love Month' };
  }
  if (dayOfWeek === 0 || dayOfWeek === 6) {
    return { tier: 'RARE', colors: ['#FF4081', '#E91E63', '#F48FB1'], description: 'Weekend Edition' };
  }
  return { tier: 'COMMON', colors: ['#FFB6C1', '#F8BBD0', '#E1BEE7'], description: 'Standard Edition' };
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '';
  const lines = [];
  for (let n = 0; n < words.length; n++) {
    const testLine = line + words[n] + ' ';
    if (ctx.measureText(testLine).width > maxWidth && n > 0) {
      lines.push(line);
      line = words[n] + ' ';
    } else {
      line = testLine;
    }
  }
  lines.push(line);
  const startY = y - (lines.length * lineHeight) / 2;
  lines.forEach((l, i) => ctx.fillText(l, x, startY + i * lineHeight));
}

export function generateFreeNFT(confessionData) {
  return new Promise((resolve) => {
    const canvas = document.createElement('canvas');
    canvas.width = 1080;
    canvas.height = 1080;
    const ctx = canvas.getContext('2d');
    const rarity = calculateRarity(confessionData.createdAt);

    const gradient = ctx.createLinearGradient(0, 0, 1080, 1080);
    gradient.addColorStop(0, rarity.colors[0]);
    gradient.addColorStop(0.5, rarity.colors[1]);
    gradient.addColorStop(1, rarity.colors[2]);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 1080, 1080);

    const heartCount = rarity.tier === 'MYTHIC' ? 30 : rarity.tier === 'LEGENDARY' ? 25 : 20;
    for (let i = 0; i < heartCount; i++) {
      ctx.fillStyle = `rgba(255,255,255,${Math.random() * 0.3 + 0.1})`;
      ctx.font = `${Math.random() * 50 + 40}px Arial`;
      ctx.fillText('💕', Math.random() * 1000, Math.random() * 1000);
    }

    ctx.strokeStyle = 'rgba(255,255,255,0.5)';
    ctx.lineWidth = 20;
    ctx.strokeRect(40, 40, 1000, 1000);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 70px serif';
    ctx.textAlign = 'center';
    ctx.fillText('CONFESSION CERTIFICATE', 540, 150);
    ctx.font = 'bold 45px sans-serif';
    ctx.fillText(rarity.tier, 540, 220);

    ctx.font = '50px serif';
    const question = confessionData.question || 'Will you be mine?';
    wrapText(ctx, question, 540, 450, 900, 60);

    ctx.font = 'bold 55px sans-serif';
    ctx.fillStyle = '#FFD700';
    ctx.fillText(confessionData.response?.answer || 'Yes! 💗', 540, 650);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '35px sans-serif';
    ctx.fillText(
      new Date(confessionData.createdAt).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }),
      540,
      850
    );

    ctx.font = 'bold 25px sans-serif';
    ctx.fillStyle = 'rgba(255,255,255,0.7)';
    ctx.fillText('BASE SEPOLIA TESTNET', 540, 950);

    ctx.font = '20px monospace';
    ctx.textAlign = 'right';
    ctx.fillText(`#${confessionData.id}`, 1020, 100);
    ctx.textAlign = 'left';
    ctx.fillText('⚡ Base Sepolia', 60, 1020);

    canvas.toBlob((blob) => resolve(blob), 'image/png');
  });
}
