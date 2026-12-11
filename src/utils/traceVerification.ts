import {
  AlphaType,
  ColorType,
  FontSlant,
  FontWeight,
  PaintStyle,
  SkCanvas,
  Skia,
  SkImage,
  SkSurface,
  StrokeCap,
  TextAlign,
} from '@shopify/react-native-skia';

export interface TracePoint {
  x: number;
  y: number;
}

export interface TraceLetterGuide {
  /** Pre-rendered translucent glyph overlay for the tracing canvas */
  guideImage: SkImage | null;
  /** Downsampled binary mask of core glyph pixels (`1` = ink, `0` = empty) */
  coreMask: Uint8Array;
  /** Uniformly resampled skeleton template points in `[0, canvasSize]` coordinate space */
  templatePoints: TracePoint[];
  /** Skeleton polylines partitioned by disconnected component (captures loops, stems, dots) */
  componentPointSets: TracePoint[][];
  corePixelCount: number;
  maskSize: number;
  canvasSize: number;
}

export interface TraceEvaluationResult {
  /** True when similarity score >= 80%, completeness >= 90%, and all letter parts are drawn */
  passed: boolean;
  /** Similarity percentage (`0`..`100`) mapped via `exp(-k * d) * 100` */
  score: number;
  /** Normalized similarity score (`0`..`1`) */
  normalizedScore: number;
  /** Fraction of skeleton template points reached by the user's trace (`0`..`1`) */
  templateCoverage: number;
  /** Normalized bidirectional Chamfer distance */
  chamferDistance: number;
  /** Exponential score (`0`..`1`) of drawn ink staying on the template path */
  userFitScore: number;
  /** True when user strokes clearly stray off the guided letter */
  isScribbleOrOffPath: boolean;
}

const DEFAULT_MASK_SIZE = 112;
const RESAMPLE_POINT_COUNT = 120;
const MIN_COMPONENT_PIXELS = 6;
const PASS_SCORE_THRESHOLD = 0.8;
const MIN_TEMPLATE_COVERAGE = 0.9;
const MIN_COMPONENT_COVERAGE = 0.75;
const EXP_DECAY_K = 6.5;

const MIN_CUMULATIVE_WRONG_FIT = 0.68;
const MIN_LAST_STROKE_FIT = 0.58;

const guideCache = new Map<string, TraceLetterGuide>();

/**
 * Computes total Euclidean arc length across a set of polylines.
 */
function measurePolylinesLength(polylines: TracePoint[][]): number {
  let total = 0;
  for (let i = 0; i < polylines.length; i++) {
    const line = polylines[i];
    for (let j = 1; j < line.length; j++) {
      total += Math.hypot(line[j].x - line[j - 1].x, line[j].y - line[j - 1].y);
    }
  }
  return total;
}

/**
 * Uniformly resamples multi-stroke polylines into `targetCount` equidistant points
 * so finger speed and touch sampling rate do not skew distance metrics.
 */
export function resamplePolylines(
  polylines: TracePoint[][],
  targetCount = RESAMPLE_POINT_COUNT,
): TracePoint[] {
  const nonEmpty = polylines.filter((p) => p.length > 0);
  if (nonEmpty.length === 0 || targetCount <= 0) return [];

  const lengths = nonEmpty.map((line) => {
    let len = 0;
    for (let i = 1; i < line.length; i++) {
      len += Math.hypot(line[i].x - line[i - 1].x, line[i].y - line[i - 1].y);
    }
    return len;
  });

  const totalLength = lengths.reduce((acc, l) => acc + l, 0);

  // Distribute targetCount across strokes proportionally while preserving single-tap dots
  const allocations = nonEmpty.map((_, idx) => {
    if (totalLength <= 0.001) {
      return idx === 0 ? Math.max(1, targetCount - (nonEmpty.length - 1)) : 1;
    }
    return Math.max(1, Math.round((lengths[idx] / totalLength) * targetCount));
  });

  // Adjust rounding drift to match exact targetCount
  let sum = allocations.reduce((a, b) => a + b, 0);
  let adjustIdx = 0;
  while (sum !== targetCount && nonEmpty.length > 0) {
    if (sum > targetCount && allocations[adjustIdx] > 1) {
      allocations[adjustIdx]--;
      sum--;
    } else if (sum < targetCount) {
      allocations[adjustIdx]++;
      sum++;
    }
    adjustIdx = (adjustIdx + 1) % nonEmpty.length;
    if (adjustIdx === 0 && sum > targetCount && allocations.every((a) => a <= 1)) {
      break;
    }
  }

  const resampled: TracePoint[] = [];

  for (let s = 0; s < nonEmpty.length; s++) {
    const line = nonEmpty[s];
    const count = allocations[s];
    const strokeLen = lengths[s];

    if (line.length === 1 || strokeLen <= 0.001 || count === 1) {
      for (let k = 0; k < count; k++) {
        resampled.push({ x: line[0].x, y: line[0].y });
      }
      continue;
    }

    const step = strokeLen / (count - 1);
    let accumulated = 0;
    let prev = line[0];
    resampled.push({ x: prev.x, y: prev.y });

    let nextTarget = step;
    let i = 1;
    while (i < line.length && resampled.length < targetCount) {
      const curr = line[i];
      const segLen = Math.hypot(curr.x - prev.x, curr.y - prev.y);
      if (accumulated + segLen >= nextTarget && segLen > 0) {
        const t = (nextTarget - accumulated) / segLen;
        const nx = prev.x + (curr.x - prev.x) * t;
        const ny = prev.y + (curr.y - prev.y) * t;
        const pt = { x: nx, y: ny };
        resampled.push(pt);
        prev = pt;
        accumulated = 0;
        nextTarget = step;
      } else {
        accumulated += segLen;
        prev = curr;
        i++;
      }
    }

    // Ensure endpoint inclusion for rounding leftovers
    while (resampled.length < allocations.slice(0, s + 1).reduce((a, b) => a + b, 0)) {
      const last = line[line.length - 1];
      resampled.push({ x: last.x, y: last.y });
    }
  }

  return resampled;
}

/**
 * Applies Zhang-Suen morphological thinning to reduce a filled glyph mask
 * to its 1-pixel topological centerline skeleton (preserving loops and dots).
 */
function zhangSuenThinning(source: Uint8Array, size: number): Uint8Array {
  const img = new Uint8Array(source);
  const toRemove: number[] = [];
  let changed = true;
  let iterations = 0;

  while (changed && iterations < 40) {
    changed = false;
    iterations++;

    for (let step = 0; step < 2; step++) {
      toRemove.length = 0;
      for (let y = 1; y < size - 1; y++) {
        const row = y * size;
        for (let x = 1; x < size - 1; x++) {
          const idx = row + x;
          if (img[idx] === 0) continue;

          const p2 = img[idx - size];
          const p3 = img[idx - size + 1];
          const p4 = img[idx + 1];
          const p5 = img[idx + size + 1];
          const p6 = img[idx + size];
          const p7 = img[idx + size - 1];
          const p8 = img[idx - 1];
          const p9 = img[idx - size - 1];

          const neighbors = p2 + p3 + p4 + p5 + p6 + p7 + p8 + p9;
          if (neighbors < 2 || neighbors > 6) continue;

          let transitions = 0;
          if (p2 === 0 && p3 === 1) transitions++;
          if (p3 === 0 && p4 === 1) transitions++;
          if (p4 === 0 && p5 === 1) transitions++;
          if (p5 === 0 && p6 === 1) transitions++;
          if (p6 === 0 && p7 === 1) transitions++;
          if (p7 === 0 && p8 === 1) transitions++;
          if (p8 === 0 && p9 === 1) transitions++;
          if (p9 === 0 && p2 === 1) transitions++;
          if (transitions !== 1) continue;

          if (step === 0) {
            if (p2 * p4 * p6 !== 0 || p4 * p6 * p8 !== 0) continue;
          } else {
            if (p2 * p4 * p8 !== 0 || p2 * p6 * p8 !== 0) continue;
          }

          toRemove.push(idx);
        }
      }

      if (toRemove.length > 0) {
        changed = true;
        for (let k = 0; k < toRemove.length; k++) {
          img[toRemove[k]] = 0;
        }
      }
    }
  }

  return img;
}

const NEIGHBOR_8: readonly [number, number][] = [
  [-1, -1],
  [0, -1],
  [1, -1],
  [1, 0],
  [1, 1],
  [0, 1],
  [-1, 1],
  [-1, 0],
];

/**
 * Extracts 8-connected components from `coreMask` and walks each component's thinned skeleton
 * into smooth polylines inside `[0, canvasSize]` coordinate space.
 */
function extractComponentPolylines(
  coreMask: Uint8Array,
  skeletonMask: Uint8Array,
  maskSize: number,
  canvasSize: number,
): { allPolylines: TracePoint[][]; componentPointSets: TracePoint[][] } {
  const visitedCore = new Uint8Array(maskSize * maskSize);
  const queue = new Uint16Array(maskSize * maskSize);
  const pixelToCanvas = canvasSize / maskSize;

  const allPolylines: TracePoint[][] = [];
  const componentPointSets: TracePoint[][] = [];

  for (let start = 0; start < maskSize * maskSize; start++) {
    if (coreMask[start] === 0 || visitedCore[start] === 1) continue;

    let head = 0;
    let tail = 0;
    queue[tail++] = start;
    visitedCore[start] = 1;

    while (head < tail) {
      const idx = queue[head++];
      const x = idx % maskSize;
      const y = (idx / maskSize) | 0;

      for (let n = 0; n < NEIGHBOR_8.length; n++) {
        const nx = x + NEIGHBOR_8[n][0];
        const ny = y + NEIGHBOR_8[n][1];
        if (nx >= 0 && nx < maskSize && ny >= 0 && ny < maskSize) {
          const nIdx = ny * maskSize + nx;
          if (coreMask[nIdx] === 1 && visitedCore[nIdx] === 0) {
            visitedCore[nIdx] = 1;
            queue[tail++] = nIdx;
          }
        }
      }
    }

    if (tail < MIN_COMPONENT_PIXELS) continue;

    // Collect skeleton pixels belonging to this connected glyph component
    const skelPixels: number[] = [];
    for (let i = 0; i < tail; i++) {
      if (skeletonMask[queue[i]] === 1) {
        skelPixels.push(queue[i]);
      }
    }
    if (skelPixels.length === 0) {
      // Tiny solid dot fallback: use centroid of component
      let sx = 0;
      let sy = 0;
      for (let i = 0; i < tail; i++) {
        sx += queue[i] % maskSize;
        sy += (queue[i] / maskSize) | 0;
      }
      const pt = {
        x: (sx / tail + 0.5) * pixelToCanvas,
        y: (sy / tail + 0.5) * pixelToCanvas,
      };
      allPolylines.push([pt]);
      componentPointSets.push([pt]);
      continue;
    }

    const skelSet = new Set<number>(skelPixels);
    const visitedSkel = new Set<number>();
    const componentLines: TracePoint[][] = [];

    // Prefer endpoints first so open branches walk continuously without artificial splits
    const degreeOf = (idx: number) => {
      const x = idx % maskSize;
      const y = (idx / maskSize) | 0;
      let deg = 0;
      for (let n = 0; n < NEIGHBOR_8.length; n++) {
        const nx = x + NEIGHBOR_8[n][0];
        const ny = y + NEIGHBOR_8[n][1];
        if (nx >= 0 && nx < maskSize && ny >= 0 && ny < maskSize) {
          if (skelSet.has(ny * maskSize + nx)) deg++;
        }
      }
      return deg;
    };

    const orderedStarts = [...skelPixels].sort((a, b) => degreeOf(a) - degreeOf(b));

    for (let k = 0; k < orderedStarts.length; k++) {
      const seed = orderedStarts[k];
      if (visitedSkel.has(seed)) continue;

      const line: TracePoint[] = [];
      let curr: number = seed;
      while (curr !== -1) {
        visitedSkel.add(curr);
        const cx: number = curr % maskSize;
        const cy: number = (curr / maskSize) | 0;
        line.push({
          x: (cx + 0.5) * pixelToCanvas,
          y: (cy + 0.5) * pixelToCanvas,
        });

        let nextPixel = -1;
        for (let n = 0; n < NEIGHBOR_8.length; n++) {
          const nx = cx + NEIGHBOR_8[n][0];
          const ny = cy + NEIGHBOR_8[n][1];
          if (nx >= 0 && nx < maskSize && ny >= 0 && ny < maskSize) {
            const candidate = ny * maskSize + nx;
            if (skelSet.has(candidate) && !visitedSkel.has(candidate)) {
              nextPixel = candidate;
              break;
            }
          }
        }
        curr = nextPixel;
      }

      componentLines.push(line);
      allPolylines.push(line);
    }

    const compPoints = resamplePolylines(
      componentLines,
      Math.max(4, Math.min(48, skelPixels.length)),
    );
    if (compPoints.length > 0) {
      componentPointSets.push(compPoints);
    }
  }

  return { allPolylines, componentPointSets };
}

function findInkBounds(
  pixels: Uint8Array | Float32Array,
  size: number,
): { minX: number; minY: number; maxX: number; maxY: number } | null {
  let minX = size;
  let minY = size;
  let maxX = -1;
  let maxY = -1;

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const alpha = pixels[(y * size + x) * 4 + 3];
      if (alpha > 20) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  if (maxX < minX || maxY < minY) return null;
  return { minX, minY, maxX, maxY };
}

function buildParagraph(letter: string, canvasSize: number, fontSize: number, colorHex: string) {
  const builder = Skia.ParagraphBuilder.Make({ textAlign: TextAlign.Center });
  builder.pushStyle({
    color: Skia.Color(colorHex),
    fontSize,
    fontStyle: { weight: FontWeight.SemiBold },
  });
  builder.addText(letter);
  builder.pop();
  const paragraph = builder.build();
  paragraph.layout(canvasSize);
  return paragraph;
}

function readSnapshotRgbaPixels(image: SkImage): Uint8Array | Float32Array | null {
  const info = image.getImageInfo();
  return image.readPixels(0, 0, {
    width: info.width,
    height: info.height,
    colorType: ColorType.RGBA_8888,
    alphaType: info.alphaType || AlphaType.Unpremul,
  });
}

function paintLetterWithFontFallback(
  canvas: SkCanvas,
  letter: string,
  canvasSize: number,
  colorHex: string,
): void {
  canvas.clear(Skia.Color('transparent'));
  const fontMgr = Skia.FontMgr.System();
  const typeface = fontMgr.matchFamilyStyle('sans-serif', {
    weight: 600,
    width: 5,
    slant: FontSlant.Upright,
  });
  const fontSize = Math.round(canvasSize * 0.6);
  const font = Skia.Font(typeface, fontSize);
  const textPaint = Skia.Paint();
  textPaint.setColor(Skia.Color(colorHex));
  textPaint.setAntiAlias(true);
  const measured = font.measureText(letter);
  const x = Math.round((canvasSize - measured.width) / 2 - measured.x);
  const y = Math.round((canvasSize - measured.height) / 2 - measured.y);
  canvas.drawText(letter, x, y, textPaint, font);
}

/**
 * Renders dependent Bengali marks (`ং`, `ঃ`, `ঁ`) directly as pure vector paths so
 * HarfBuzz does not insert Unicode's dotted placeholder circle (`◌`).
 */
function drawPureCombiningMarkToCanvas(
  canvas: SkCanvas,
  letter: string,
  canvasSize: number,
  colorHex: string,
): boolean {
  if (letter !== 'ং' && letter !== 'ঃ' && letter !== 'ঁ') {
    return false;
  }

  const paint = Skia.Paint();
  paint.setColor(Skia.Color(colorHex));
  paint.setAntiAlias(true);
  paint.setStrokeCap(StrokeCap.Round);

  if (letter === 'ং') {
    paint.setStyle(PaintStyle.Stroke);
    paint.setStrokeWidth(canvasSize * 0.085);
    canvas.drawCircle(canvasSize * 0.5, canvasSize * 0.5, canvasSize * 0.21, paint);
    return true;
  }

  if (letter === 'ঃ') {
    paint.setStyle(PaintStyle.Stroke);
    paint.setStrokeWidth(canvasSize * 0.07);
    canvas.drawCircle(canvasSize * 0.5, canvasSize * 0.34, canvasSize * 0.115, paint);
    canvas.drawCircle(canvasSize * 0.5, canvasSize * 0.66, canvasSize * 0.115, paint);
    return true;
  }

  // চন্দ্রবিন্দু (`ঁ`): smooth upturned crescent arc + bold dot centered above
  paint.setStyle(PaintStyle.Stroke);
  paint.setStrokeWidth(canvasSize * 0.088);
  const crescent = Skia.Path.Make();
  crescent.moveTo(canvasSize * 0.24, canvasSize * 0.48);
  crescent.quadTo(canvasSize * 0.5, canvasSize * 0.8, canvasSize * 0.76, canvasSize * 0.48);
  canvas.drawPath(crescent, paint);

  const dotPaint = Skia.Paint();
  dotPaint.setColor(Skia.Color(colorHex));
  dotPaint.setAntiAlias(true);
  dotPaint.setStyle(PaintStyle.Fill);
  canvas.drawCircle(canvasSize * 0.5, canvasSize * 0.33, canvasSize * 0.068, dotPaint);
  return true;
}

function paintLetterToCanvas(
  canvas: SkCanvas,
  letter: string,
  canvasSize: number,
  colorHex: string,
): void {
  canvas.clear(Skia.Color('transparent'));

  if (drawPureCombiningMarkToCanvas(canvas, letter, canvasSize, colorHex)) {
    return;
  }

  // Primary: Skia Paragraph (HarfBuzz shaping for English + Bengali Unicode)
  try {
    let fontSize = Math.round(canvasSize * 0.62);
    let paragraph = buildParagraph(letter, canvasSize, fontSize, colorHex);
    const maxW = paragraph.getMaxIntrinsicWidth();
    const paraH = paragraph.getHeight();
    const scaleDown = Math.min(
      1,
      maxW > 0 ? (canvasSize * 0.74) / maxW : 1,
      paraH > 0 ? (canvasSize * 0.76) / paraH : 1,
    );
    if (scaleDown < 0.99) {
      fontSize = Math.max(48, Math.floor(fontSize * scaleDown));
      paragraph = buildParagraph(letter, canvasSize, fontSize, colorHex);
    }
    const drawY = Math.round((canvasSize - paragraph.getHeight()) / 2);
    paragraph.paint(canvas, 0, drawY);
    return;
  } catch {
    paintLetterWithFontFallback(canvas, letter, canvasSize, colorHex);
  }
}

/**
 * Generates and caches a centered letter overlay `SkImage`, skeletonized equidistant
 * `templatePoints` (`N = 120`), and per-component point sets in `[0, canvasSize]`.
 */
export function getOrCreateTraceLetterGuide(
  letter: string,
  canvasSize: number,
): TraceLetterGuide | null {
  const cacheKey = `${letter}:${canvasSize}`;
  const cached = guideCache.get(cacheKey);
  if (cached) return cached;

  let rawSurface: SkSurface | null = null;
  let centeredSurface: SkSurface | null = null;
  let maskSurface: SkSurface | null = null;

  try {
    rawSurface =
      Skia.Surface.Make(canvasSize, canvasSize) ??
      Skia.Surface.MakeOffscreen(canvasSize, canvasSize);
    centeredSurface =
      Skia.Surface.Make(canvasSize, canvasSize) ??
      Skia.Surface.MakeOffscreen(canvasSize, canvasSize);
    maskSurface =
      Skia.Surface.Make(DEFAULT_MASK_SIZE, DEFAULT_MASK_SIZE) ??
      Skia.Surface.MakeOffscreen(DEFAULT_MASK_SIZE, DEFAULT_MASK_SIZE);
    if (!rawSurface || !centeredSurface || !maskSurface) {
      return null;
    }

    const rawCanvas = rawSurface.getCanvas();
    const maskCanvas = maskSurface.getCanvas();
    const maskPaint = Skia.Paint();
    maskPaint.setStyle(PaintStyle.Fill);

    const captureDownsampledBounds = () => {
      rawSurface!.flush();
      const snapRaw = rawSurface!.makeImageSnapshot();
      const snap = snapRaw.makeNonTextureImage() ?? snapRaw;

      maskCanvas.clear(Skia.Color('transparent'));
      maskCanvas.drawImageRect(
        snap,
        Skia.XYWHRect(0, 0, canvasSize, canvasSize),
        Skia.XYWHRect(0, 0, DEFAULT_MASK_SIZE, DEFAULT_MASK_SIZE),
        maskPaint,
      );
      maskSurface!.flush();

      const maskImgRaw = maskSurface!.makeImageSnapshot();
      const maskImg = maskImgRaw.makeNonTextureImage() ?? maskImgRaw;
      const pixels = readSnapshotRgbaPixels(maskImg);
      const inkBounds = pixels ? findInkBounds(pixels, DEFAULT_MASK_SIZE) : null;
      return { snap, pixels, inkBounds };
    };

    paintLetterToCanvas(rawCanvas, letter, canvasSize, '#334155');
    let {
      snap: rawSnapshot,
      pixels: rawMaskPixels,
      inkBounds: bounds,
    } = captureDownsampledBounds();

    if (!bounds) {
      paintLetterWithFontFallback(rawCanvas, letter, canvasSize, '#334155');
      const retried = captureDownsampledBounds();
      rawSnapshot = retried.snap;
      rawMaskPixels = retried.pixels;
      bounds = retried.inkBounds;
    }

    if (!rawMaskPixels) return null;

    let shiftX = 0;
    let shiftY = 0;
    let targetScale = 1;

    if (bounds) {
      const inkW = bounds.maxX - bounds.minX + 1;
      const inkH = bounds.maxY - bounds.minY + 1;
      const maxTargetInk = DEFAULT_MASK_SIZE * 0.7;
      const neededScale = Math.min(
        maxTargetInk / Math.max(1, inkW),
        maxTargetInk / Math.max(1, inkH),
      );
      targetScale = Math.max(0.85, Math.min(1.65, neededScale));

      const inkCenterX = ((bounds.minX + bounds.maxX) / 2 / DEFAULT_MASK_SIZE) * canvasSize;
      const inkCenterY = ((bounds.minY + bounds.maxY) / 2 / DEFAULT_MASK_SIZE) * canvasSize;
      shiftX = canvasSize / 2 - inkCenterX * targetScale;
      shiftY = canvasSize / 2 - inkCenterY * targetScale;
    }

    // Centered translucent visual stencil overlay
    const centeredCanvas = centeredSurface.getCanvas();
    centeredCanvas.clear(Skia.Color('transparent'));
    const guidePaint = Skia.Paint();
    guidePaint.setAlphaf(0.38);
    centeredCanvas.drawImageRect(
      rawSnapshot,
      Skia.XYWHRect(0, 0, canvasSize, canvasSize),
      Skia.XYWHRect(shiftX, shiftY, canvasSize * targetScale, canvasSize * targetScale),
      guidePaint,
    );
    centeredSurface.flush();
    const guideSnapshot = centeredSurface.makeImageSnapshot();
    const guideImage = guideSnapshot.makeNonTextureImage() ?? guideSnapshot;

    // Sample aligned opaque ink 1:1 into binary Core Mask
    const ratio = DEFAULT_MASK_SIZE / canvasSize;
    maskCanvas.clear(Skia.Color('transparent'));
    maskCanvas.drawImageRect(
      rawSnapshot,
      Skia.XYWHRect(0, 0, canvasSize, canvasSize),
      Skia.XYWHRect(
        shiftX * ratio,
        shiftY * ratio,
        DEFAULT_MASK_SIZE * targetScale,
        DEFAULT_MASK_SIZE * targetScale,
      ),
      maskPaint,
    );
    maskSurface.flush();

    const finalMaskImageRaw = maskSurface.makeImageSnapshot();
    const finalMaskImage = finalMaskImageRaw.makeNonTextureImage() ?? finalMaskImageRaw;
    const finalMaskPixels = readSnapshotRgbaPixels(finalMaskImage);
    if (!finalMaskPixels) return null;

    const coreMask = new Uint8Array(DEFAULT_MASK_SIZE * DEFAULT_MASK_SIZE);
    let corePixelCount = 0;
    for (let i = 0; i < coreMask.length; i++) {
      if (finalMaskPixels[i * 4 + 3] >= 64) {
        coreMask[i] = 1;
        corePixelCount++;
      }
    }

    if (corePixelCount === 0) return null;

    const skeletonMask = zhangSuenThinning(coreMask, DEFAULT_MASK_SIZE);
    const { allPolylines, componentPointSets } = extractComponentPolylines(
      coreMask,
      skeletonMask,
      DEFAULT_MASK_SIZE,
      canvasSize,
    );
    const templatePoints = resamplePolylines(allPolylines, RESAMPLE_POINT_COUNT);

    if (templatePoints.length === 0) return null;

    const guide: TraceLetterGuide = {
      guideImage,
      coreMask,
      templatePoints,
      componentPointSets,
      corePixelCount,
      maskSize: DEFAULT_MASK_SIZE,
      canvasSize,
    };

    guideCache.set(cacheKey, guide);
    return guide;
  } catch {
    return null;
  }
}

/**
 * Computes raw nearest-neighbor Euclidean distances (in px) from each `source` point to `target`.
 */
function computeNearestDistancesPx(source: TracePoint[], target: TracePoint[]): number[] {
  if (source.length === 0 || target.length === 0) return [];

  const distances = new Array<number>(source.length);
  for (let i = 0; i < source.length; i++) {
    const sx = source[i].x;
    const sy = source[i].y;
    let minSq = Infinity;
    for (let j = 0; j < target.length; j++) {
      const dx = sx - target[j].x;
      const dy = sy - target[j].y;
      const dSq = dx * dx + dy * dy;
      if (dSq < minSq) minSq = dSq;
    }
    distances[i] = Math.sqrt(minSq);
  }
  return distances;
}

/**
 * Computes mean normalized distance after subtracting `graceRadiusPx`.
 */
function meanNormalizedFromDistances(
  distancesPx: number[],
  canvasSize: number,
  graceRadiusPx: number,
): number {
  if (distancesPx.length === 0) return 1;
  let totalNormDist = 0;
  for (let i = 0; i < distancesPx.length; i++) {
    totalNormDist += Math.max(0, distancesPx[i] - graceRadiusPx) / canvasSize;
  }
  return totalNormDist / distancesPx.length;
}

/**
 * Evaluates user strokes against the uniformly resampled skeleton template using
 * direction/order-invariant Chamfer distance, exponential decay (`>= 80%`), and
 * strict completeness coverage so missing tails/segments (10-20%) cannot pass early.
 */
export function evaluateLetterTrace(
  strokes: TracePoint[][],
  guide: TraceLetterGuide | null,
): TraceEvaluationResult {
  if (!guide || guide.templatePoints.length === 0) {
    return {
      passed: false,
      score: 0,
      normalizedScore: 0,
      templateCoverage: 0,
      chamferDistance: 1,
      userFitScore: 1,
      isScribbleOrOffPath: false,
    };
  }

  const userPoints = resamplePolylines(strokes, RESAMPLE_POINT_COUNT);
  if (userPoints.length === 0) {
    return {
      passed: false,
      score: 0,
      normalizedScore: 0,
      templateCoverage: 0,
      chamferDistance: 1,
      userFitScore: 1,
      isScribbleOrOffPath: false,
    };
  }

  const canvasSize = guide.canvasSize;
  // Half-width of visible glyph stroke (~6.5px on 260px slate) keeps in-guide strokes forgiving
  const graceRadiusPx = Math.max(4, canvasSize * 0.025);
  const visitRadiusPx = Math.max(9, canvasSize * 0.056);
  const maxAllowedP95GapPx = Math.max(16, canvasSize * 0.09);

  const userToTemplatePx = computeNearestDistancesPx(userPoints, guide.templatePoints);
  const templateToUserPx = computeNearestDistancesPx(guide.templatePoints, userPoints);

  const userToTemplateDist = meanNormalizedFromDistances(
    userToTemplatePx,
    canvasSize,
    graceRadiusPx,
  );
  const templateToUserDist = meanNormalizedFromDistances(
    templateToUserPx,
    canvasSize,
    graceRadiusPx,
  );

  let visitedTemplateCount = 0;
  for (let i = 0; i < templateToUserPx.length; i++) {
    if (templateToUserPx[i] <= visitRadiusPx) {
      visitedTemplateCount++;
    }
  }
  const templateCoverage = visitedTemplateCount / templateToUserPx.length;

  const sortedTemplateDists = [...templateToUserPx].sort((a, b) => a - b);
  const p95Idx = Math.min(
    sortedTemplateDists.length - 1,
    Math.floor(sortedTemplateDists.length * 0.95),
  );
  const p95TemplateGapPx = sortedTemplateDists[p95Idx] ?? canvasSize;

  const chamferDistance = 0.45 * userToTemplateDist + 0.55 * templateToUserDist;
  const normalizedScore = Math.exp(-EXP_DECAY_K * chamferDistance);
  const score = Math.round(normalizedScore * 1000) / 10;
  const userFitScore = Math.exp(-EXP_DECAY_K * userToTemplateDist);

  // Verify every disconnected part of complex Bengali glyphs (e.g. dots on ড়, ঃ, ঁ) was traced
  let allComponentsVisited = true;
  if (guide.componentPointSets.length > 1) {
    const componentVisitRadius = Math.max(10, canvasSize * 0.075);
    for (let c = 0; c < guide.componentPointSets.length; c++) {
      const compPts = guide.componentPointSets[c];
      const compDists = computeNearestDistancesPx(compPts, userPoints);
      let visitedPoints = 0;
      for (let i = 0; i < compDists.length; i++) {
        if (compDists[i] <= componentVisitRadius) {
          visitedPoints++;
        }
      }
      if (visitedPoints / compPts.length < MIN_COMPONENT_COVERAGE) {
        allComponentsVisited = false;
        break;
      }
    }
  }

  const passed =
    normalizedScore >= PASS_SCORE_THRESHOLD &&
    userFitScore >= PASS_SCORE_THRESHOLD &&
    templateCoverage >= MIN_TEMPLATE_COVERAGE &&
    p95TemplateGapPx <= maxAllowedP95GapPx &&
    allComponentsVisited;

  // Check last stroke independently so an off-path stroke is caught without erasing clean progress
  const totalDrawnLength = measurePolylinesLength(strokes);
  let lastStrokeFit = 1;
  let lastStrokeLength = 0;
  if (strokes.length > 0) {
    const lastStroke = strokes[strokes.length - 1];
    lastStrokeLength = measurePolylinesLength([lastStroke]);
    const lastPoints = resamplePolylines([lastStroke], 48);
    if (lastPoints.length > 0) {
      const lastDists = computeNearestDistancesPx(lastPoints, guide.templatePoints);
      const lastDist = meanNormalizedFromDistances(lastDists, canvasSize, graceRadiusPx);
      lastStrokeFit = Math.exp(-EXP_DECAY_K * lastDist);
    }
  }

  const isCumulativeWrong =
    totalDrawnLength >= canvasSize * 0.22 && userFitScore < MIN_CUMULATIVE_WRONG_FIT;
  const isLastStrokeWrong =
    lastStrokeLength >= canvasSize * 0.16 && lastStrokeFit < MIN_LAST_STROKE_FIT;

  const isScribbleOrOffPath = !passed && (isCumulativeWrong || isLastStrokeWrong);

  return {
    passed,
    score,
    normalizedScore,
    templateCoverage,
    chamferDistance,
    userFitScore,
    isScribbleOrOffPath,
  };
}
