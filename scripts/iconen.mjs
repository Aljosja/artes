// Maakt de iconen voor Android uit app/logo.svg. Alles wat telt past in de veilige zone (80%) van maskable.
import sharp from 'sharp';
for (const [naam, maat] of [['icoon-192', 192], ['icoon-512', 512], ['icoon-maskable-512', 512]]) await sharp('app/logo.svg', { density: 144 }).resize(maat, maat).png({ compressionLevel: 9 }).toFile(`app/${naam}.png`);
