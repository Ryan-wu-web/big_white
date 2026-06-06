import sharp from 'sharp';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const srcPath = 'C:\\Users\\Lenovo\\Desktop\\bigbai_pto.jpg';
const baseDir = path.join(__dirname, 'android', 'app', 'src', 'main', 'res');

const sizes = {
  'mipmap-mdpi': 48,
  'mipmap-hdpi': 72,
  'mipmap-xhdpi': 96,
  'mipmap-xxhdpi': 144,
  'mipmap-xxxhdpi': 192
};

async function generateIcons() {
  console.log('Starting icon generation...');
  console.log(`Source: ${srcPath}`);
  console.log(`Output dir: ${baseDir}`);

  // 检查源文件是否存在
  if (!fs.existsSync(srcPath)) {
    console.error(`ERROR: Source file not found: ${srcPath}`);
    process.exit(1);
  }

  // 获取图片信息
  const metadata = await sharp(srcPath).metadata();
  console.log(`Source image size: ${metadata.width}x${metadata.height}`);

  for (const [folder, size] of Object.entries(sizes)) {
    const outputDir = path.join(baseDir, folder);
    console.log(`\nProcessing ${folder} (${size}x${size})...`);

    // 调整图片尺寸
    const resized = await sharp(srcPath)
      .resize(size, size, { fit: 'cover', position: 'center' })
      .png()
      .toBuffer();

    // 保存为 ic_launcher.png
    const outputPath = path.join(outputDir, 'ic_launcher.png');
    fs.writeFileSync(outputPath, resized);
    console.log(`  Saved: ${outputPath}`);

    // 同时保存为 ic_launcher_foreground.png 和 ic_launcher_round.png
    const foregroundPath = path.join(outputDir, 'ic_launcher_foreground.png');
    const roundPath = path.join(outputDir, 'ic_launcher_round.png');
    fs.writeFileSync(foregroundPath, resized);
    fs.writeFileSync(roundPath, resized);
    console.log(`  Saved: ${foregroundPath}`);
    console.log(`  Saved: ${roundPath}`);
  }

  console.log('\nAll icons generated successfully!');
}

generateIcons().catch(err => {
  console.error('Error:', err);
  process.exit(1);
});
