import { describe, expect, it } from 'vitest';
import { cloudinaryPosterUrl, mediaKindFromUrl, mediaMimeType, shareImageUrl } from './media-type';

const cloud = 'https://res.cloudinary.com/portfolio-cloud';

describe('mediaKindFromUrl', () => {
  it('classifies by extension, gif as image', () => {
    expect(mediaKindFromUrl(`${cloud}/image/upload/v1/cover.gif`)).toBe('image');
    expect(mediaKindFromUrl(`${cloud}/image/upload/v1/cover.webp`)).toBe('image');
    expect(mediaKindFromUrl(`${cloud}/video/upload/v1/clip.mp4`)).toBe('video');
    expect(mediaKindFromUrl('https://example.org/clip.webm?version=2')).toBe('video');
    expect(mediaKindFromUrl('https://example.org/clip.MOV#t=3')).toBe('video');
    expect(mediaKindFromUrl('https://example.org/song.mp3')).toBe('audio');
    expect(mediaKindFromUrl('https://example.org/doc.pdf')).toBe('file');
    expect(mediaKindFromUrl('https://example.org/archive.tar.gz')).toBe('file');
  });

  it('audio extension wins over the Cloudinary video resource type', () => {
    expect(mediaKindFromUrl(`${cloud}/video/upload/v1/voice.m4a`)).toBe('audio');
  });

  it('falls back to the Cloudinary resource type without an extension', () => {
    expect(mediaKindFromUrl(`${cloud}/video/upload/v1/clip`)).toBe('video');
    expect(mediaKindFromUrl(`${cloud}/raw/upload/v1/notes`)).toBe('file');
    expect(mediaKindFromUrl(`${cloud}/image/upload/v1/cover`)).toBe('image');
    expect(mediaKindFromUrl('/fixtures/archive-cover.svg')).toBe('image');
    expect(mediaKindFromUrl('https://example.org/no-extension')).toBe('image');
  });
});

describe('mediaMimeType', () => {
  it('names video/audio types and nothing else', () => {
    expect(mediaMimeType('https://example.org/clip.mp4')).toBe('video/mp4');
    expect(mediaMimeType('https://example.org/clip.mov')).toBe('video/quicktime');
    expect(mediaMimeType('https://example.org/song.mp3')).toBe('audio/mpeg');
    expect(mediaMimeType('https://example.org/cover.png')).toBeUndefined();
  });
});

describe('cloudinaryPosterUrl / shareImageUrl', () => {
  it('derives a jpg poster frame for Cloudinary video only', () => {
    expect(cloudinaryPosterUrl(`${cloud}/video/upload/v1/clip.mp4`))
      .toBe(`${cloud}/video/upload/v1/clip.jpg`);
    expect(cloudinaryPosterUrl('https://example.org/clip.mp4')).toBeUndefined();
    expect(cloudinaryPosterUrl(`${cloud}/image/upload/v1/cover.png`)).toBeUndefined();
  });

  it('shares images as-is, video posters, and nothing for audio/file', () => {
    expect(shareImageUrl(`${cloud}/image/upload/v1/cover.gif`)).toBe(`${cloud}/image/upload/v1/cover.gif`);
    expect(shareImageUrl(`${cloud}/video/upload/v1/clip.webm`)).toBe(`${cloud}/video/upload/v1/clip.jpg`);
    expect(shareImageUrl('https://example.org/clip.mp4')).toBeUndefined();
    expect(shareImageUrl('https://example.org/song.mp3')).toBeUndefined();
    expect(shareImageUrl(undefined)).toBeUndefined();
  });
});
