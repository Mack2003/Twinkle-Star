#!/usr/bin/env node

/**
 * Interactive CLI to detect (or manually specify) a newly added letter sprite sheet
 * and audio file, inspect its grid/frames/duration, and wire it across:
 *   1. src/constants/images.ts
 *   2. src/constants/sound-effects.ts
 *   3. src/utils/audioControl.ts
 *   4. src/data/characters/<charName>.ts
 *   5. src/data/alphabets.ts (or alphabetsBn.ts)
 *   6. metro.config.js (if a new audio extension needs to be registered)
 *
 * Usage:
 *   npm run add-sprite
 *   yarn add-sprite
 */

const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const readline = require('readline');

const ROOT = process.cwd();
const SPRITES_DIR = path.join(ROOT, 'src', 'assets', 'sprites');
const AUDIO_DIR = path.join(ROOT, 'src', 'assets', 'audio');
const IMAGES_TS = path.join(ROOT, 'src', 'constants', 'images.ts');
const SOUND_EFFECTS_TS = path.join(ROOT, 'src', 'constants', 'sound-effects.ts');
const AUDIO_CONTROL_TS = path.join(ROOT, 'src', 'utils', 'audioControl.ts');
const ALPHABETS_TS = path.join(ROOT, 'src', 'data', 'alphabets.ts');
const ALPHABETS_BN_TS = path.join(ROOT, 'src', 'data', 'alphabetsBn.ts');
const CHARACTERS_DIR = path.join(ROOT, 'src', 'data', 'characters');
const METRO_CONFIG = path.join(ROOT, 'metro.config.js');

const SPRITE_EXTENSIONS = new Set(['.webp', '.png', '.jpg', '.jpeg']);
const AUDIO_EXTENSIONS = new Set(['.opus', '.m4a', '.mp3', '.wav', '.ogg', '.aac']);
const BUILTIN_METRO_AUDIO_EXTS = new Set(['.m4a', '.mp3', '.wav', '.aac']);

function createPrompt() {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
    terminal: Boolean(process.stdin.isTTY),
  });
  const lineQueue = [];
  const waiters = [];
  let closed = false;

  rl.on('line', (line) => {
    const waiter = waiters.shift();
    if (waiter) {
      waiter(line.trim());
    } else {
      lineQueue.push(line.trim());
    }
  });

  rl.on('close', () => {
    closed = true;
    while (waiters.length > 0) {
      const waiter = waiters.shift();
      waiter('');
    }
  });

  const ask = (question) => {
    process.stdout.write(question);
    if (lineQueue.length > 0) {
      return Promise.resolve(lineQueue.shift());
    }
    if (closed) {
      return Promise.resolve('');
    }
    return new Promise((resolve) => {
      waiters.push(resolve);
    });
  };

  return { rl, ask };
}

function listFilesWithMtime(dirPath, allowedExts) {
  if (!fs.existsSync(dirPath)) return [];
  return fs
    .readdirSync(dirPath, { withFileTypes: true })
    .filter((entry) => entry.isFile() && allowedExts.has(path.extname(entry.name).toLowerCase()))
    .map((entry) => {
      const fullPath = path.join(dirPath, entry.name);
      return {
        name: entry.name,
        fullPath,
        mtimeMs: fs.statSync(fullPath).mtimeMs,
      };
    })
    .sort((a, b) => b.mtimeMs - a.mtimeMs);
}

function getUnregisteredAssets() {
  const imagesSource = fs.readFileSync(IMAGES_TS, 'utf8');
  const soundSource = fs.readFileSync(SOUND_EFFECTS_TS, 'utf8');

  const sprites = listFilesWithMtime(SPRITES_DIR, SPRITE_EXTENSIONS).filter(
    (file) => !imagesSource.includes(file.name),
  );
  const audios = listFilesWithMtime(AUDIO_DIR, AUDIO_EXTENSIONS).filter(
    (file) => !soundSource.includes(file.name),
  );

  return { sprites, audios };
}

function stripAssetSuffix(fileName, type) {
  const stem = path.basename(fileName, path.extname(fileName));
  if (type === 'sprite') {
    return stem.replace(/[-_]?sprite$/i, '');
  }
  return stem.replace(/[-_]?sprite[-_]?audio$/i, '').replace(/[-_]?audio$/i, '');
}

function findBestDetectedPair(sprites, audios) {
  for (const sprite of sprites) {
    const spriteBase = stripAssetSuffix(sprite.name, 'sprite').toLowerCase();
    const matchedAudio = audios.find(
      (audio) => stripAssetSuffix(audio.name, 'audio').toLowerCase() === spriteBase,
    );
    if (matchedAudio) {
      return { sprite: sprite.name, audio: matchedAudio.name, matchedByName: true };
    }
  }
  if (sprites.length > 0 && audios.length > 0) {
    return { sprite: sprites[0].name, audio: audios[0].name, matchedByName: false };
  }
  if (sprites.length > 0) {
    return { sprite: sprites[0].name, audio: '', matchedByName: false };
  }
  return null;
}

function deriveIdentifiers(spriteFileName, targetLetter) {
  const baseSlug = stripAssetSuffix(spriteFileName, 'sprite')
    .replace(/[^a-zA-Z0-9\u0980-\u09FF]+/g, '-')
    .replace(/^-+|-+$/g, '');
  const parts = baseSlug.split('-').filter(Boolean);

  const inferredLetter =
    targetLetter ||
    (parts[0] && /^[a-zA-Z\u0980-\u09FF]$/.test(parts[0]) ? parts[0].toUpperCase() : '');

  const asciiParts = parts.map((p) => p.replace(/[^a-zA-Z0-9]/g, '')).filter(Boolean);

  const camelStem =
    asciiParts.length > 0
      ? asciiParts
          .map((p, idx) =>
            idx === 0 ? p.toLowerCase() : p.charAt(0).toUpperCase() + p.slice(1).toLowerCase(),
          )
          .join('')
      : `letter${inferredLetter || 'Reward'}`;

  const upperSnake =
    asciiParts.length > 0
      ? asciiParts.map((p) => p.toUpperCase()).join('_')
      : `LETTER_${(inferredLetter || 'REWARD').toUpperCase()}`;

  return {
    letter: inferredLetter,
    camelFileStem: camelStem,
    characterExport: `${camelStem}Character`,
    characterId:
      asciiParts.length > 0 ? asciiParts.map((p) => p.toLowerCase()).join('_') : camelStem,
    spriteConst: `SPRITE_${upperSnake}`,
    soundConst: `SOUND_${upperSnake}`,
  };
}

function inspectSpriteAndAudio(spriteFullPath, audioFullPath) {
  const pythonScript = `
import json, os, struct, sys
from PIL import Image

sprite_path = sys.argv[1]
audio_path = sys.argv[2]

im = Image.open(sprite_path)
w, h = im.size
cell = 512 if (w % 512 == 0 and h % 512 == 0) else None
if cell is None:
    for candidate in (1080, 1024, 512, 256):
        if w % candidate == 0 and h % candidate == 0:
            cell = candidate
            break
if cell is None:
    raise RuntimeError(f"Unsupported sprite sheet dimensions {w}x{h}; expected grid cells divisible by 512/1024/1080.")

cols = w // cell
rows = h // cell
non_empty = []
for i in range(cols * rows):
    cx = (i % cols) * cell
    cy = (i // cols) * cell
    if im.crop((cx, cy, cx + cell, cy + cell)).getbbox() is not None:
        non_empty.append(i)

if not non_empty:
    raise RuntimeError("No non-empty frames detected in sprite sheet.")

start_frame = 0
end_frame = non_empty[-1]
frame_count = end_frame - start_frame + 1

ext = os.path.splitext(audio_path)[1].lower() if audio_path else ""
duration_sec = None
if audio_path:
    data = open(audio_path, "rb").read()
    if ext in (".opus", ".ogg"):
        pos = data.rfind(b"OggS")
        if pos != -1 and len(data) >= pos + 14:
            granule = struct.unpack("<q", data[pos+6:pos+14])[0]
            if granule > 0:
                duration_sec = granule / 48000.0
    elif ext in (".m4a", ".mp4"):
        idx = data.find(b"mvhd")
        if idx != -1:
            ver = data[idx + 4]
            if ver == 0 and len(data) >= idx + 24:
                ts, dur = struct.unpack(">II", data[idx+16:idx+24])
                if ts > 0:
                    duration_sec = dur / ts
            elif ver == 1 and len(data) >= idx + 36:
                ts, dur = struct.unpack(">IQ", data[idx+24:idx+36])
                if ts > 0:
                    duration_sec = dur / ts
    elif ext == ".wav":
        import wave
        with wave.open(audio_path, "rb") as wf:
            duration_sec = wf.getnframes() / float(wf.getframerate())
    if duration_sec is None or duration_sec <= 0:
        duration_sec = 10.0

fps = round(frame_count / duration_sec, 1) if duration_sec else 12
total_cells = cols * rows
auto_empty_trailing = total_cells - 1 - end_frame
print(json.dumps({
    "width": w,
    "height": h,
    "cellSize": cell,
    "columns": cols,
    "rows": rows,
    "totalGridCells": total_cells,
    "autoEmptyTrailing": auto_empty_trailing,
    "startFrame": start_frame,
    "endFrame": end_frame,
    "frameCount": frame_count,
    "audioDurationSec": round(duration_sec, 3) if duration_sec else None,
    "fps": fps,
}))
`.trim();

  const raw = execFileSync('python', ['-c', pythonScript, spriteFullPath, audioFullPath || ''], {
    encoding: 'utf8',
  });
  return JSON.parse(raw.trim());
}

function ensureMetroAudioExtension(audioFileName) {
  const ext = path.extname(audioFileName).toLowerCase();
  if (BUILTIN_METRO_AUDIO_EXTS.has(ext)) return false;
  const cleanExt = ext.replace(/^\./, '');

  if (!fs.existsSync(METRO_CONFIG)) {
    const content = `const { getDefaultConfig } = require('expo/metro-config');\n\nconst config = getDefaultConfig(__dirname);\n\nif (!config.resolver.assetExts.includes('${cleanExt}')) {\n  config.resolver.assetExts.push('${cleanExt}');\n}\n\nmodule.exports = config;\n`;
    fs.writeFileSync(METRO_CONFIG, content, 'utf8');
    return true;
  }

  const current = fs.readFileSync(METRO_CONFIG, 'utf8');
  if (current.includes(`'${cleanExt}'`) || current.includes(`"${cleanExt}"`)) {
    return false;
  }

  const updated = current.replace(
    /module\.exports\s*=\s*config;/,
    `if (!config.resolver.assetExts.includes('${cleanExt}')) {\n  config.resolver.assetExts.push('${cleanExt}');\n}\n\nmodule.exports = config;`,
  );
  fs.writeFileSync(METRO_CONFIG, updated, 'utf8');
  return true;
}

function updateImagesConstants(spriteConst, spriteFileName) {
  let content = fs.readFileSync(IMAGES_TS, 'utf8');
  const exportLine = `export const ${spriteConst} = require('@/assets/sprites/${spriteFileName}');`;
  if (content.includes(exportLine) || content.includes(spriteFileName)) {
    return false;
  }

  const anchor = 'export const SPRITE_BABY_COW';
  if (content.includes(anchor)) {
    content = content.replace(anchor, `${exportLine}\n${anchor}`);
  } else {
    content = `${content.trimEnd()}\n${exportLine}\n`;
  }
  fs.writeFileSync(IMAGES_TS, content, 'utf8');
  return true;
}

function updateSoundEffectsConstants(soundConst, audioFileName) {
  let content = fs.readFileSync(SOUND_EFFECTS_TS, 'utf8');
  const exportLine = `export const ${soundConst} = require('@/assets/audio/${audioFileName}');`;
  if (content.includes(exportLine) || content.includes(audioFileName)) {
    return false;
  }

  const anchor = 'export const SOUND_CHILDREN_YEAH_SOUND_ONWINE';
  if (content.includes(anchor)) {
    content = content.replace(anchor, `${exportLine}\n${anchor}`);
  } else {
    content = `${exportLine}\n${content}`;
  }
  fs.writeFileSync(SOUND_EFFECTS_TS, content, 'utf8');
  return true;
}

function updateAudioControlCalibration(soundConst) {
  let content = fs.readFileSync(AUDIO_CONTROL_TS, 'utf8');
  let changed = false;

  if (!content.includes(soundConst)) {
    content = content.replace(
      /(import\s*\{[\s\S]*?)(SOUND_CHILDREN_YEAH_SOUND_ONWINE,)/,
      `$1${soundConst},\n  $2`,
    );
    changed = true;
  }

  const calibrationMarker = '} else if (';
  const targetBlockRegex =
    /(sourceKey === SOUND_[A-Z0-9_]+(?:\s*\|\|\s*sourceKey === SOUND_[A-Z0-9_]+)*)\s*\)\s*\{\s*calibration = 0\.85;/;
  const match = content.match(targetBlockRegex);
  if (match && !match[1].includes(soundConst)) {
    content = content.replace(
      targetBlockRegex,
      `$1 ||\n    sourceKey === ${soundConst}\n  ) {\n    calibration = 0.85;`,
    );
    changed = true;
  } else if (!match && content.includes('sourceKey === SOUND_CHILDREN_YEAH_SOUND_ONWINE')) {
    content = content.replace(
      `${calibrationMarker}\n    sourceKey === SOUND_TAP`,
      `} else if (sourceKey === ${soundConst}) {\n    calibration = 0.85;\n  } else if (sourceKey === SOUND_TAP`,
    );
    changed = true;
  }

  if (changed) {
    fs.writeFileSync(AUDIO_CONTROL_TS, content, 'utf8');
  }
  return changed;
}

function writeCharacterFile(ids, meta, spriteFileName) {
  const targetPath = path.join(CHARACTERS_DIR, `${ids.camelFileStem}.ts`);
  const content = `import { CharacterConfig } from '@/components/AnimatedSprite';
import { ${ids.spriteConst} } from '@/constants/images';

/**
 * Letter ${ids.letter} reward sprite sheet configuration (${spriteFileName}).
 * Sheet dimensions: ${meta.width}x${meta.height}, ${meta.columns} columns x ${meta.rows} rows (${meta.cellSize}x${meta.cellSize} per cell), frames ${meta.startFrame}..${meta.endFrame} active.
 * \`fps\` is customizable; \`learn-abcd.tsx\` dynamically syncs the paired reward audio playback rate
 * so audio and animation cover one single trip together.
 */
export const ${ids.characterExport}: CharacterConfig = {
  id: '${ids.characterId}',
  defaultDisplayWidth: ${meta.cellSize},
  defaultDisplayHeight: ${meta.cellSize},
  defaultColumns: ${meta.columns},
  defaultRows: ${meta.rows},
  defaultFps: ${meta.fps},
  defaultFrameWidth: ${meta.cellSize},
  defaultFrameHeight: ${meta.cellSize},
  animations: {
    celebrate: {
      source: ${ids.spriteConst},
      startFrame: ${meta.startFrame},
      endFrame: ${meta.endFrame},
      loop: false,
      fps: ${meta.fps},
    },
  },
};
`;
  fs.writeFileSync(targetPath, content, 'utf8');
  return path.relative(ROOT, targetPath);
}

function updateAlphabetLessonFile(ids, hasAudio) {
  const isBengali = /[\u0980-\u09FF]/.test(ids.letter);
  const filePath = isBengali ? ALPHABETS_BN_TS : ALPHABETS_TS;
  let content = fs.readFileSync(filePath, 'utf8');

  if (hasAudio && !content.includes(ids.soundConst)) {
    if (/from '@\/constants\/sound-effects';/.test(content)) {
      content = content.replace(
        /(import\s*\{[\s\S]*?)(\}\s*from '@\/constants\/sound-effects';)/,
        `$1  ${ids.soundConst},\n$2`,
      );
    } else {
      content = `import { ${ids.soundConst} } from '@/constants/sound-effects';\n${content}`;
    }
  }

  const charImport = `import { ${ids.characterExport} } from '@/data/characters/${ids.camelFileStem}';`;
  if (!content.includes(charImport)) {
    const lastCharImportIdx = content.lastIndexOf("from '@/data/characters/");
    if (lastCharImportIdx !== -1) {
      const lineEnd = content.indexOf('\n', lastCharImportIdx);
      content = `${content.slice(0, lineEnd + 1)}${charImport}\n${content.slice(lineEnd + 1)}`;
    } else {
      const anchor = "from '@/utils/speech';";
      content = content.replace(anchor, `${anchor}\n${charImport}`);
    }
  }

  const escapedLetter = ids.letter.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const entryRegex = new RegExp(
    `(\\{\\s*letter:\\s*'${escapedLetter}'[\\s\\S]*?expectedAudioKeywords:\\s*\\[[^\\]]*\\],)([\\s\\S]*?\\n\\s*\\},)`,
  );
  const match = content.match(entryRegex);
  if (!match) {
    throw new Error(
      `Could not find letter '${ids.letter}' in ${path.relative(ROOT, filePath)}. Make sure the letter exists first.`,
    );
  }

  const rewardAudioLine = hasAudio ? `\n      rewardAudio: ${ids.soundConst},` : '';
  const rewardBlock = `\n    rewardSprite: {\n      character: ${ids.characterExport},\n      idleAnimation: 'celebrate',\n      rewardAnimation: 'celebrate',${rewardAudioLine}\n    },`;

  if (/rewardSprite\s*:/.test(match[0])) {
    throw new Error(
      `Letter '${ids.letter}' in ${path.relative(ROOT, filePath)} already has a rewardSprite configured.`,
    );
  }

  content = content.replace(entryRegex, `$1${rewardBlock}$2`);
  fs.writeFileSync(filePath, content, 'utf8');
  return path.relative(ROOT, filePath);
}

async function main() {
  const { rl, ask } = createPrompt();

  try {
    console.log('\n=== Twinkle Star: Add Letter Sprite & Audio ===\n');
    const { sprites, audios } = getUnregisteredAssets();
    const detected = findBestDetectedPair(sprites, audios);

    let chosenSprite = '';
    let chosenAudio = '';
    let targetLetter = '';
    let isManualMode = false;

    if (detected) {
      const suggestedIds = deriveIdentifiers(detected.sprite, '');
      console.log('Detected unregistered assets:');
      console.log(`  Sprite : ${detected.sprite}`);
      console.log(`  Audio  : ${detected.audio || '(none — optional)'}`);
      console.log(`  Letter : ${suggestedIds.letter || '(unknown — will prompt)'}`);
      if (detected.audio && !detected.matchedByName) {
        console.log('  (Note: matched newest unregistered sprite & audio by timestamp)');
      }
      console.log('');

      const choice = (
        await ask('Confirm? Type "ok" to implement, "manual" for custom filenames, or "cancel": ')
      ).toLowerCase();

      if (choice === 'ok' || choice === 'o' || choice === 'y' || choice === 'yes') {
        chosenSprite = detected.sprite;
        chosenAudio = detected.audio;
        targetLetter = suggestedIds.letter;
      } else if (choice === 'manual' || choice === 'm') {
        isManualMode = true;
      } else {
        console.log('Cancelled.');
        process.exit(0);
      }
    } else {
      console.log('No new unregistered sprite detected automatically.');
      const choice = (
        await ask('Type "manual" to enter filenames manually, or "cancel" to exit: ')
      ).toLowerCase();
      if (choice === 'manual' || choice === 'm') {
        isManualMode = true;
      } else {
        console.log('Cancelled.');
        process.exit(0);
      }
    }

    if (isManualMode) {
      chosenSprite = await ask(
        'Enter sprite filename with extension (required, in src/assets/sprites/): ',
      );
      if (!chosenSprite) {
        console.error('❌ Error: Sprite filename with extension is required.');
        process.exit(1);
      }
      chosenAudio = await ask(
        'Enter audio filename with extension (optional, in src/assets/audio/ — press Enter to skip): ',
      );
      const inferred = deriveIdentifiers(chosenSprite, '').letter;
      const letterAnswer = await ask(
        `Enter target letter${inferred ? ` [Enter for "${inferred}"]` : ''}: `,
      );
      targetLetter = (letterAnswer || inferred).trim();

      const confirmManual = (
        await ask(
          `\nConfirm lookup & setup for:\n  Sprite: ${chosenSprite}\n  Audio : ${chosenAudio || '(none — optional)'}\n  Letter: ${targetLetter || '(unspecified)'}\nType "ok" to proceed or "cancel": `,
        )
      ).toLowerCase();

      if (
        confirmManual !== 'ok' &&
        confirmManual !== 'o' &&
        confirmManual !== 'y' &&
        confirmManual !== 'yes'
      ) {
        console.log('Cancelled.');
        process.exit(0);
      }
    }

    if (!chosenSprite) {
      console.error('❌ Error: Sprite filename with extension is required.');
      process.exit(1);
    }

    const hasAudio = Boolean(chosenAudio);
    const spriteFullPath = path.join(SPRITES_DIR, chosenSprite);
    const audioFullPath = hasAudio ? path.join(AUDIO_DIR, chosenAudio) : null;

    if (!fs.existsSync(spriteFullPath)) {
      console.error(`❌ Error: Sprite file not found at src/assets/sprites/${chosenSprite}`);
      process.exit(1);
    }
    if (audioFullPath && !fs.existsSync(audioFullPath)) {
      console.error(`❌ Error: Audio file not found at src/assets/audio/${chosenAudio}`);
      process.exit(1);
    }

    if (!targetLetter) {
      targetLetter = await ask('Enter target alphabet letter (e.g. H or অ): ');
    }
    targetLetter = /[\u0980-\u09FF]/.test(targetLetter)
      ? targetLetter.trim()
      : targetLetter.trim().toUpperCase();

    if (!targetLetter) {
      console.error('❌ Error: Target letter could not be determined.');
      process.exit(1);
    }

    console.log('\nAnalyzing sprite sheet...');
    const meta = inspectSpriteAndAudio(spriteFullPath, audioFullPath);
    console.log(
      `  Grid: ${meta.columns}x${meta.rows} = ${meta.totalGridCells} total cells (${meta.cellSize}px)${meta.audioDurationSec ? `, Audio: ${meta.audioDurationSec}s` : ', Audio: none'}`,
    );
    console.log(
      `  Auto-detected empty frames at the end: ${meta.autoEmptyTrailing} (active frames 0..${meta.endFrame})`,
    );

    const emptyAnswer = await ask(
      `How many empty frames are at the end? [Enter for ${meta.autoEmptyTrailing}, or type count]: `,
    );
    if (emptyAnswer !== '') {
      const parsedEmpty = Number(emptyAnswer);
      if (!Number.isInteger(parsedEmpty) || parsedEmpty < 0 || parsedEmpty >= meta.totalGridCells) {
        console.error(
          `❌ Error: Invalid empty frame count "${emptyAnswer}". Expected integer between 0 and ${meta.totalGridCells - 1}.`,
        );
        process.exit(1);
      }
      meta.endFrame = meta.totalGridCells - 1 - parsedEmpty;
      meta.frameCount = meta.endFrame - meta.startFrame + 1;
      meta.fps = meta.audioDurationSec
        ? Number((meta.frameCount / meta.audioDurationSec).toFixed(1))
        : 12;
    }

    console.log(
      `  Using frames: ${meta.startFrame}..${meta.endFrame} (${meta.frameCount} active frames) -> FPS: ${meta.fps}`,
    );

    const ids = deriveIdentifiers(chosenSprite, targetLetter);
    const touchedFiles = [];

    if (hasAudio && ensureMetroAudioExtension(chosenAudio)) {
      touchedFiles.push('metro.config.js');
    }
    if (updateImagesConstants(ids.spriteConst, chosenSprite)) {
      touchedFiles.push('src/constants/images.ts');
    }
    if (hasAudio && updateSoundEffectsConstants(ids.soundConst, chosenAudio)) {
      touchedFiles.push('src/constants/sound-effects.ts');
    }
    if (hasAudio && updateAudioControlCalibration(ids.soundConst)) {
      touchedFiles.push('src/utils/audioControl.ts');
    }

    const charRelPath = writeCharacterFile(ids, meta, chosenSprite);
    touchedFiles.push(charRelPath);

    const alphabetRelPath = updateAlphabetLessonFile(ids, hasAudio);
    touchedFiles.push(alphabetRelPath);

    console.log('\nFormatting updated files...');
    try {
      execFileSync('npx', ['eslint', '--fix', ...touchedFiles], {
        stdio: 'inherit',
        shell: process.platform === 'win32',
      });
    } catch {
      console.warn('⚠️  ESLint reported warnings or formatting adjustments.');
    }

    console.log('\n✅ Successfully configured sprite & audio!');
    touchedFiles.forEach((f) => console.log(`   - ${f}`));
  } catch (err) {
    console.error(`\n❌ Error: ${err instanceof Error ? err.message : String(err)}`);
    process.exit(1);
  } finally {
    rl.close();
  }
}

main();
