/**
 * Media Source Validation and Type Recognition Layer
 * Enforces 100% direct native DOM video streaming (HLS, DASH, MP4, WebM)
 */

export type MediaSourceType = 'hls' | 'dash' | 'mp4' | 'webm' | 'invalid';

export interface MediaSourceValidationResult {
  type: MediaSourceType;
  isDirectMedia: boolean;
  isValid: boolean;
  formatLabel: string;
  errorMessage?: string;
  url: string;
}

export function validateMediaSource(url: string | undefined | null): MediaSourceValidationResult {
  if (!url || typeof url !== 'string' || url.trim().length === 0) {
    return {
      type: 'invalid',
      isDirectMedia: false,
      isValid: false,
      formatLabel: 'غير صالح',
      errorMessage: 'رابط مصدر الفيديو فارغ أو غير موجود.',
      url: url || '',
    };
  }

  const cleanUrl = url.trim();

  // Check valid protocol
  try {
    const parsed = new URL(cleanUrl);
    if (!['http:', 'https:', 'blob:', 'data:'].includes(parsed.protocol)) {
      return {
        type: 'invalid',
        isDirectMedia: false,
        isValid: false,
        formatLabel: 'بروتوكول غير مدعوم',
        errorMessage: `بروتوكول الرابط (${parsed.protocol}) غير مدعوم لتشغيل الفيديو المباشر.`,
        url: cleanUrl,
      };
    }
  } catch {
    return {
      type: 'invalid',
      isDirectMedia: false,
      isValid: false,
      formatLabel: 'رابط غير صحيح',
      errorMessage: 'صيغة عنوان URL المدخل غير صحيحة.',
      url: cleanUrl,
    };
  }

  // Direct HLS Stream (.m3u8)
  if (cleanUrl.toLowerCase().includes('.m3u8') || cleanUrl.includes('/hls/')) {
    return {
      type: 'hls',
      isDirectMedia: true,
      isValid: true,
      formatLabel: 'HLS Master Playlist (.m3u8)',
      url: cleanUrl,
    };
  }

  // Direct MPEG-DASH Stream (.mpd)
  if (cleanUrl.toLowerCase().includes('.mpd') || cleanUrl.includes('/dash/')) {
    return {
      type: 'dash',
      isDirectMedia: true,
      isValid: true,
      formatLabel: 'MPEG-DASH Manifest (.mpd)',
      url: cleanUrl,
    };
  }

  // Direct MP4 Video
  if (cleanUrl.toLowerCase().includes('.mp4') || cleanUrl.includes('/mp4/')) {
    return {
      type: 'mp4',
      isDirectMedia: true,
      isValid: true,
      formatLabel: 'Direct MP4 Video',
      url: cleanUrl,
    };
  }

  // Direct WebM Video
  if (cleanUrl.toLowerCase().includes('.webm')) {
    return {
      type: 'webm',
      isDirectMedia: true,
      isValid: true,
      formatLabel: 'Direct WebM Video',
      url: cleanUrl,
    };
  }

  // Fallback: Assume direct media stream
  return {
    type: 'hls',
    isDirectMedia: true,
    isValid: true,
    formatLabel: 'Direct Streaming Stream',
    url: cleanUrl,
  };
}
