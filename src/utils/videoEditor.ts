import JSZip from 'jszip';
import type { CountryFlagCode, SubtitleStyle, VideoPack } from '../types';
import {
  buildWordTimings,
  chunkWordTimings,
  getActiveSubtitleAtTime,
} from './subtitleTiming';
import { formatPackAsJson, formatPackAsTxt } from './studioLogic';

export interface RenderOptions {
  clip1File: File;
  clip2File?: File | null;
  thumbnailFile?: File | null;
  bannerQuestion: string;
  countryFlag: CountryFlagCode;
  followLabel: string;
  followingLabel: string;
  subtitleStyle: SubtitleStyle;
  clip1Dialogue: string;
  clip2Dialogue: string;
  includeThumbFrame: boolean;
  hookCutFirst: boolean;
  normalizeLoudness: boolean;
  signal?: AbortSignal;
  onProgress?: (progress: { percent: number; status: string; elapsedSec: number }) => void;
}

export interface RenderResult {
  blob: Blob;
  url: string;
  mimeType: string;
  extension: 'mp4' | 'webm';
  durationSeconds: number;
  width: number;
  height: number;
}

function pickSupportedRecorderMime(): { mimeType: string; extension: 'mp4' | 'webm' } {
  const candidates: Array<{ mime: string; ext: 'mp4' | 'webm' }> = [
    { mime: 'video/mp4;codecs=avc1.42E01E,mp4a.40.2', ext: 'mp4' },
    { mime: 'video/mp4', ext: 'mp4' },
    { mime: 'video/webm;codecs=vp9,opus', ext: 'webm' },
    { mime: 'video/webm;codecs=vp8,opus', ext: 'webm' },
    { mime: 'video/webm', ext: 'webm' },
  ];
  for (const c of candidates) {
    if (typeof MediaRecorder !== 'undefined' && MediaRecorder.isTypeSupported(c.mime)) {
      return { mimeType: c.mime, extension: c.ext };
    }
  }
  return { mimeType: 'video/webm', extension: 'webm' };
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  const lines: string[] = [];
  let line = words[0];
  for (let i = 1; i < words.length; i++) {
    const test = `${line} ${words[i]}`;
    if (ctx.measureText(test).width > maxWidth) {
      lines.push(line);
      line = words[i];
    } else {
      line = test;
    }
  }
  lines.push(line);
  return lines;
}

/** Draw circular country flag onto canvas (zero external assets) */
function drawCircularFlag(
  ctx: CanvasRenderingContext2D,
  code: CountryFlagCode,
  cx: number,
  cy: number,
  radius: number
) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.closePath();
  ctx.clip();

  const x = cx - radius;
  const y = cy - radius;
  const d = radius * 2;

  if (code === 'uk') {
    ctx.fillStyle = '#012169';
    ctx.fillRect(x, y, d, d);
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = d * 0.2;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + d, y + d);
    ctx.moveTo(x + d, y);
    ctx.lineTo(x, y + d);
    ctx.stroke();

    ctx.strokeStyle = '#C8102E';
    ctx.lineWidth = d * 0.095;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + d, y + d);
    ctx.moveTo(x + d, y);
    ctx.lineTo(x, y + d);
    ctx.stroke();

    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(cx - d * 0.14, y, d * 0.28, d);
    ctx.fillRect(x, cy - d * 0.14, d, d * 0.28);

    ctx.fillStyle = '#C8102E';
    ctx.fillRect(cx - d * 0.08, y, d * 0.16, d);
    ctx.fillRect(x, cy - d * 0.08, d, d * 0.16);
  } else if (code === 'fr') {
    ctx.fillStyle = '#002395';
    ctx.fillRect(x, y, d / 3, d);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(x + d / 3, y, d / 3, d);
    ctx.fillStyle = '#ED2939';
    ctx.fillRect(x + (d * 2) / 3, y, d / 3, d);
  } else if (code === 'it') {
    ctx.fillStyle = '#009246';
    ctx.fillRect(x, y, d / 3, d);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(x + d / 3, y, d / 3, d);
    ctx.fillStyle = '#CE2B37';
    ctx.fillRect(x + (d * 2) / 3, y, d / 3, d);
  } else if (code === 'pl') {
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(x, y, d, d / 2);
    ctx.fillStyle = '#DC143C';
    ctx.fillRect(x, y + d / 2, d, d / 2);
  } else if (code === 'us') {
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(x, y, d, d);
    ctx.fillStyle = '#B22234';
    for (let i = 0; i < 7; i += 2) {
      ctx.fillRect(x, y + (i * d) / 7, d, d / 7);
    }
    ctx.fillStyle = '#3C3B6E';
    ctx.fillRect(x, y, d * 0.52, d * 0.54);
  } else if (code === 'au') {
    ctx.fillStyle = '#012169';
    ctx.fillRect(x, y, d, d);
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = d * 0.08;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + d * 0.5, y + d * 0.5);
    ctx.moveTo(x + d * 0.5, y);
    ctx.lineTo(x, y + d * 0.5);
    ctx.stroke();
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(x + d * 0.2, y, d * 0.1, d * 0.5);
    ctx.fillRect(x, y + d * 0.2, d * 0.5, d * 0.1);
    ctx.fillStyle = '#C8102E';
    ctx.fillRect(x + d * 0.225, y, d * 0.05, d * 0.5);
    ctx.fillRect(x, y + d * 0.225, d * 0.5, d * 0.05);
    const stars = [
      [0.25, 0.75, 0.07],
      [0.75, 0.34, 0.04],
      [0.67, 0.56, 0.04],
      [0.83, 0.5, 0.04],
      [0.75, 0.76, 0.045],
    ];
    ctx.fillStyle = '#FFFFFF';
    for (const [sx, sy, sr] of stars) {
      ctx.beginPath();
      ctx.arc(x + d * sx, y + d * sy, d * sr, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();

  // Crisp subtle white rim
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(255,255,255,0.85)';
  ctx.lineWidth = Math.max(2, radius * 0.06);
  ctx.stroke();
  ctx.restore();
}

/** Draw the animated Follow button top-right alternating every 1s with clicking white hand cursor */
function drawFollowOverlay(
  ctx: CanvasRenderingContext2D,
  width: number,
  tSec: number,
  followLabel: string,
  followingLabel: string
) {
  const isFollowing = Math.floor(tSec) % 2 === 1;
  const label = isFollowing ? `✓ ${followingLabel}` : followLabel;
  const fontSize = Math.round(width * 0.038);
  const padX = Math.round(width * 0.038);
  const btnH = Math.round(width * 0.088);

  ctx.save();
  ctx.font = `700 ${fontSize}px "Plus Jakarta Sans", system-ui, sans-serif`;
  const textW = ctx.measureText(label).width;
  const btnW = Math.max(width * 0.27, textW + padX * 2);
  const bx = width - btnW - width * 0.045;
  const by = width * 0.055;

  drawRoundedRect(ctx, bx, by, btnW, btnH, btnH * 0.26);
  ctx.fillStyle = isFollowing ? '#1D4ED8' : '#2563EB';
  ctx.fill();

  ctx.fillStyle = '#FFFFFF';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, bx + btnW / 2, by + btnH / 2 + 1);

  // Subtle hand cursor bounce tapping bottom-right every 1s
  const phase = tSec % 1;
  const tapOffset = phase < 0.18 ? 4 * Math.sin((phase / 0.18) * Math.PI) : 0;
  const cx = bx + btnW - width * 0.03 - tapOffset;
  const cy = by + btnH - width * 0.01 - tapOffset;
  const s = width * 0.0022;

  ctx.translate(cx, cy);
  ctx.scale(s, s);
  ctx.beginPath();
  ctx.moveTo(0, -10);
  ctx.lineTo(6, -10);
  ctx.lineTo(6, 0);
  ctx.lineTo(14, 2);
  ctx.lineTo(14, 16);
  ctx.lineTo(4, 22);
  ctx.lineTo(-8, 18);
  ctx.lineTo(-10, 4);
  ctx.lineTo(-2, 4);
  ctx.lineTo(-2, -10);
  ctx.closePath();
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.strokeStyle = '#0F172A';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.restore();
}

/** Draw the top white rounded question banner box (NO page name) */
function drawTopBanner(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  bannerQuestion: string
) {
  const cleanText = bannerQuestion.trim().toUpperCase();
  if (!cleanText) return;

  const boxW = width * 0.88;
  const bx = (width - boxW) / 2;
  const by = height * 0.095;
  const fontSize = Math.round(width * 0.056);

  ctx.save();
  ctx.font = `800 ${fontSize}px "Barlow Condensed", "Impact", system-ui, sans-serif`;
  const lines = wrapText(ctx, cleanText, boxW - width * 0.08).slice(0, 3);
  const lineH = Math.round(fontSize * 1.12);
  const padY = Math.round(height * 0.018);
  const boxH = lines.length * lineH + padY * 2;

  ctx.shadowColor = 'rgba(0,0,0,0.4)';
  ctx.shadowBlur = 18;
  ctx.shadowOffsetY = 6;
  drawRoundedRect(ctx, bx, by, boxW, boxH, Math.round(width * 0.032));
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();

  ctx.shadowColor = 'transparent';
  ctx.fillStyle = '#000000';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const startY = by + padY + lineH / 2;
  lines.forEach((line, i) => {
    ctx.fillText(line, width / 2, startY + i * lineH);
  });
  ctx.restore();
}

/** Draw bold subtitles below middle with green/yellow word highlight or centre one-word style */
function drawSubtitles(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  style: SubtitleStyle,
  active: { chunk: { words: Array<{ word: string }> }; activeWordIndex: number } | null
) {
  if (!active || active.chunk.words.length === 0) return;

  const isCenterOneWord = style === 'center-one-word';
  const fontSize = Math.round(width * (isCenterOneWord ? 0.095 : 0.068));
  const y = height * (isCenterOneWord ? 0.56 : 0.69);
  const highlightColor = style === 'yellow-highlight' ? '#FACC15' : '#22C55E';

  ctx.save();
  ctx.font = `800 ${fontSize}px "Barlow Condensed", "Impact", system-ui, sans-serif`;
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = '#000000';
  ctx.lineWidth = Math.max(5, Math.round(fontSize * 0.17));

  if (isCenterOneWord) {
    const word = active.chunk.words[active.activeWordIndex]?.word || active.chunk.words[0].word;
    ctx.textAlign = 'center';
    ctx.strokeText(word.toUpperCase(), width / 2, y);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText(word.toUpperCase(), width / 2, y);
    ctx.restore();
    return;
  }

  const words = active.chunk.words.map((w) => w.word);
  const spaceW = ctx.measureText(' ').width;
  const wordWidths = words.map((w) => ctx.measureText(w).width);
  const totalW =
    wordWidths.reduce((sum, w) => sum + w, 0) + spaceW * Math.max(0, words.length - 1);

  let cursorX = (width - totalW) / 2;
  ctx.textAlign = 'left';
  for (let i = 0; i < words.length; i++) {
    ctx.strokeText(words[i], cursorX, y);
    ctx.fillStyle = i === active.activeWordIndex ? highlightColor : '#FFFFFF';
    ctx.fillText(words[i], cursorX, y);
    cursorX += wordWidths[i] + spaceW;
  }
  ctx.restore();
}

/** Cover-crop draw a video or image onto a 9:16 vertical canvas without distortion */
function drawCover(
  ctx: CanvasRenderingContext2D,
  source: HTMLVideoElement | HTMLImageElement,
  srcW: number,
  srcH: number,
  destW: number,
  destH: number
) {
  if (!srcW || !srcH) return;
  const srcRatio = srcW / srcH;
  const destRatio = destW / destH;
  let sx = 0;
  let sy = 0;
  let sw = srcW;
  let sh = srcH;
  if (srcRatio > destRatio) {
    sw = srcH * destRatio;
    sx = (srcW - sw) / 2;
  } else {
    sh = srcW / destRatio;
    sy = (srcH - sh) / 2;
  }
  ctx.drawImage(source, sx, sy, sw, sh, 0, 0, destW, destH);
}

function loadVideoElement(url: string): Promise<HTMLVideoElement> {
  return new Promise((resolve, reject) => {
    const v = document.createElement('video');
    v.src = url;
    v.playsInline = true;
    v.crossOrigin = 'anonymous';
    v.preload = 'auto';
    v.onloadedmetadata = () => resolve(v);
    v.onerror = () => reject(new Error('Could not read uploaded video file. Try MP4 or WebM.'));
  });
}

function loadImageElement(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.src = url;
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Could not read thumbnail image file.'));
  });
}

/**
 * Joins Clip 1 (+ optional Clip 2) in-browser at vertical 9:16 (720×1280 for fast smooth encoding),
 * applies the exact Official Edit Style (0.03s thumbnail frame, top white banner, alternating + Follow / Following
 * with hand cursor, bold green/yellow/one-word subtitles, circular country flag, loudness-normalized audio),
 * and outputs a real downloadable video Blob + preview URL.
 */
export async function renderOfficialEditedVideo(options: RenderOptions): Promise<RenderResult> {
  const startedAt = Date.now();
  const report = (percent: number, status: string) => {
    options.onProgress?.({
      percent: Math.min(100, Math.max(0, Math.round(percent))),
      status,
      elapsedSec: Math.floor((Date.now() - startedAt) / 1000),
    });
  };

  report(2, 'Loading uploaded clips...');
  const url1 = URL.createObjectURL(options.clip1File);
  const url2 = options.clip2File ? URL.createObjectURL(options.clip2File) : null;
  const thumbUrl = options.thumbnailFile ? URL.createObjectURL(options.thumbnailFile) : null;

  const cleanupUrls = () => {
    URL.revokeObjectURL(url1);
    if (url2) URL.revokeObjectURL(url2);
    if (thumbUrl) URL.revokeObjectURL(thumbUrl);
  };

  try {
    const clip1 = await loadVideoElement(url1);
    const clip2 = url2 ? await loadVideoElement(url2) : null;
    const thumbImg = thumbUrl ? await loadImageElement(thumbUrl) : null;

    const width = 720;
    const height = 1280;
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Browser canvas unavailable.');

    const hookDuration = options.hookCutFirst ? Math.min(2.0, clip1.duration * 0.2) : 0;
    const thumbDuration = options.includeThumbFrame && thumbImg ? 0.06 : 0;
    const d1 = clip1.duration || 0;
    const d2 = clip2 ? clip2.duration || 0 : 0;
    const totalDuration = thumbDuration + hookDuration + d1 + d2;
    if (totalDuration <= 0.1) {
      throw new Error('Uploaded clip duration is too short or unreadable.');
    }

    // Build timed subtitle chunks mapped across Clip 1 + Clip 2
    const c1Offset = thumbDuration + hookDuration;
    const wordsPerChunk = options.subtitleStyle === 'center-one-word' ? 1 : 4;
    const subChunks = [
      ...chunkWordTimings(buildWordTimings(options.clip1Dialogue, c1Offset, d1), wordsPerChunk),
      ...(clip2
        ? chunkWordTimings(
            buildWordTimings(options.clip2Dialogue, c1Offset + d1, d2),
            wordsPerChunk
          )
        : []),
    ];

    // Setup Web Audio API loudness normalizer (no music added!)
    const audioCtx = new AudioContext();
    const dest = audioCtx.createMediaStreamDestination();
    const compressor = audioCtx.createDynamicsCompressor();
    compressor.threshold.value = -18;
    compressor.knee.value = 12;
    compressor.ratio.value = 4;
    compressor.attack.value = 0.005;
    compressor.release.value = 0.12;
    const makeupGain = audioCtx.createGain();
    makeupGain.gain.value = options.normalizeLoudness ? 1.35 : 1.0;
    compressor.connect(makeupGain);
    makeupGain.connect(dest);

    const src1 = audioCtx.createMediaElementSource(clip1);
    src1.connect(compressor);
    let src2: MediaElementAudioSourceNode | null = null;
    if (clip2) {
      src2 = audioCtx.createMediaElementSource(clip2);
      src2.connect(compressor);
    }
    if (audioCtx.state === 'suspended') {
      await audioCtx.resume();
    }

    // Combine canvas video stream + normalized audio stream
    const canvasStream = canvas.captureStream(30);
    const mixedStream = new MediaStream([
      ...canvasStream.getVideoTracks(),
      ...dest.stream.getAudioTracks(),
    ]);

    const { mimeType, extension } = pickSupportedRecorderMime();
    const recorder = new MediaRecorder(mixedStream, {
      mimeType,
      videoBitsPerSecond: 4_500_000,
    });
    const chunks: BlobPart[] = [];
    recorder.ondataavailable = (ev) => {
      if (ev.data && ev.data.size > 0) chunks.push(ev.data);
    };

    const stopped = new Promise<void>((resolve, reject) => {
      recorder.onstop = () => resolve();
      recorder.onerror = () => reject(new Error('Video recording failed in this browser.'));
    });

    const checkAbort = () => {
      if (options.signal?.aborted) {
        throw new Error('Render cancelled.');
      }
    };

    const drawOfficialOverlays = (tSec: number) => {
      drawTopBanner(ctx, width, height, options.bannerQuestion);
      drawFollowOverlay(ctx, width, tSec, options.followLabel, options.followingLabel);
      drawSubtitles(
        ctx,
        width,
        height,
        options.subtitleStyle,
        getActiveSubtitleAtTime(subChunks, tSec)
      );
      drawCircularFlag(ctx, options.countryFlag, width - width * 0.11, height - width * 0.11, width * 0.068);
    };

    const playSegment = (
      video: HTMLVideoElement,
      startTime: number,
      endTime: number,
      globalStartSec: number,
      statusLabel: string
    ) =>
      new Promise<void>((resolve, reject) => {
        video.currentTime = startTime;
        let rafId = 0;

        const finish = () => {
          window.cancelAnimationFrame(rafId);
          video.pause();
          resolve();
        };

        const tick = () => {
          if (options.signal?.aborted) {
            window.cancelAnimationFrame(rafId);
            video.pause();
            reject(new Error('Render cancelled.'));
            return;
          }
          const local = video.currentTime - startTime;
          const globalT = globalStartSec + Math.max(0, local);
          drawCover(ctx, video, video.videoWidth, video.videoHeight, width, height);
          drawOfficialOverlays(globalT);
          report((globalT / totalDuration) * 96 + 2, statusLabel);

          if (video.ended || video.currentTime >= endTime - 0.04) {
            finish();
            return;
          }
          rafId = window.requestAnimationFrame(tick);
        };

        video.play().then(
          () => {
            rafId = window.requestAnimationFrame(tick);
          },
          (err) => reject(err)
        );
      });

    recorder.start(250);

    // 1. Optional 1-frame thumbnail intro (0.06s so players display cover reliably)
    if (thumbDuration > 0 && thumbImg) {
      checkAbort();
      report(4, 'Applying thumbnail start frame...');
      drawCover(ctx, thumbImg, thumbImg.naturalWidth, thumbImg.naturalHeight, width, height);
      await new Promise((r) => window.setTimeout(r, Math.round(thumbDuration * 1000)));
    }

    // 2. Optional Hook Cut First (plays opening punch of Clip 1 before full story)
    if (hookDuration > 0) {
      checkAbort();
      await playSegment(
        clip1,
        0,
        hookDuration,
        thumbDuration,
        'Cutting hook first...'
      );
    }

    // 3. Full Clip 1
    checkAbort();
    await playSegment(
      clip1,
      0,
      d1,
      thumbDuration + hookDuration,
      'Encoding Clip 1 with official overlays...'
    );

    // 4. Optional Clip 2
    if (clip2 && d2 > 0) {
      checkAbort();
      await playSegment(
        clip2,
        0,
        d2,
        thumbDuration + hookDuration + d1,
        'Joining Clip 2 with official overlays...'
      );
    }

    report(99, 'Finalizing video file...');
    recorder.stop();
    await stopped;

    src1.disconnect();
    src2?.disconnect();
    await audioCtx.close().catch(() => undefined);

    const blob = new Blob(chunks, { type: mimeType });
    const url = URL.createObjectURL(blob);
    cleanupUrls();
    report(100, 'Final edited video ready!');

    return {
      blob,
      url,
      mimeType,
      extension,
      durationSeconds: Number(totalDuration.toFixed(1)),
      width,
      height,
    };
  } catch (err) {
    cleanupUrls();
    throw err;
  }
}

/** Build a downloadable ZIP containing Final Video + Thumbnail (optional) + Caption TXT + Pack JSON */
export async function buildPackZipBlob(params: {
  pack: VideoPack;
  finalVideoBlob?: Blob | null;
  finalVideoExt?: 'mp4' | 'webm';
  thumbnailFile?: File | null;
}): Promise<Blob> {
  const zip = new JSZip();
  const slug =
    params.pack.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 48) || 'uk-interview-pack';

  if (params.finalVideoBlob) {
    zip.file(`final-video.${params.finalVideoExt || 'webm'}`, params.finalVideoBlob);
  }
  if (params.thumbnailFile) {
    const ext = params.thumbnailFile.name.split('.').pop() || 'jpg';
    zip.file(`thumbnail.${ext}`, params.thumbnailFile);
  }
  zip.file(
    `${slug}-caption-and-pack.txt`,
    formatPackAsTxt(params.pack)
  );
  zip.file(`${slug}.json`, formatPackAsJson(params.pack));

  return zip.generateAsync({ type: 'blob' });
}
