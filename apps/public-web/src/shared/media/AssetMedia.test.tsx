import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { AssetMedia } from './AssetMedia';
import { ResourceLinks } from './ResourceLinks';

const cloud = 'https://res.cloudinary.com/portfolio-cloud';

describe('AssetMedia', () => {
  it('renders video with controls, source type and Cloudinary poster', () => {
    const html = renderToStaticMarkup(
      <AssetMedia url={`${cloud}/video/upload/v1/clip.mp4`} label="데모 영상" presentation="cover" />);
    expect(html).toContain('<video');
    expect(html).toContain('controls=""');
    expect(html).toContain(`poster="${cloud}/video/upload/v1/clip.jpg"`);
    expect(html).toContain(`<source src="${cloud}/video/upload/v1/clip.mp4" type="video/mp4"/>`);
    expect(html).toContain('aria-label="데모 영상"');
  });

  it('renders webm/mov inline and audio with controls', () => {
    expect(renderToStaticMarkup(<AssetMedia url="https://example.org/clip.webm" />))
      .toContain('type="video/webm"');
    expect(renderToStaticMarkup(<AssetMedia url="https://example.org/clip.mov" />))
      .toContain('type="video/quicktime"');
    const audio = renderToStaticMarkup(<AssetMedia url="https://example.org/song.mp3" label="녹음" />);
    expect(audio).toContain('<audio');
    expect(audio).toContain('controls=""');
    expect(audio).toContain('src="https://example.org/song.mp3"');
  });

  it('keeps gif and images on the letterbox grammar for cover/thumbnail', () => {
    const gif = renderToStaticMarkup(
      <AssetMedia url={`${cloud}/image/upload/v1/anim.gif`} label="움직이는 그림" presentation="cover" />);
    expect(gif).not.toContain('<video');
    expect(gif).toContain('alt="움직이는 그림"');
    expect(gif).toContain(`src="${cloud}/image/upload/v1/anim.gif"`);
    const inline = renderToStaticMarkup(<AssetMedia url={`${cloud}/image/upload/v1/anim.gif`} label="움직이는 그림" />);
    expect(inline).toContain('<img');
    expect(inline).toContain('alt="움직이는 그림"');
  });

  it('thumbnails load lazily at card size; covers load eagerly at page size', () => {
    const thumb = renderToStaticMarkup(
      <AssetMedia url={`${cloud}/image/upload/v1/shot.png`} label="화면" presentation="thumbnail" />);
    expect(thumb).toContain(`src="${cloud}/image/upload/c_limit,w_800,f_auto,q_auto/v1/shot.png"`);
    expect(thumb).toContain('loading="lazy"');
    expect(thumb).not.toContain('blur');
    const cover = renderToStaticMarkup(
      <AssetMedia url={`${cloud}/image/upload/v1/shot.png`} label="화면" presentation="cover" />);
    expect(cover).toContain('c_limit,w_1600');
    expect(cover).toContain('loading="eager"');
    const external = renderToStaticMarkup(
      <AssetMedia url="https://example.org/shot.png" presentation="thumbnail" />);
    expect(external).toContain('src="https://example.org/shot.png"');
  });

  it('thumbnail video shows the poster without interactive controls', () => {
    const html = renderToStaticMarkup(
      <AssetMedia url={`${cloud}/video/upload/v1/clip.mp4`} presentation="thumbnail" />);
    expect(html).not.toContain('<video');
    expect(html).toContain('clip.jpg');
    const posterless = renderToStaticMarkup(
      <AssetMedia url="https://example.org/clip.mp4" label="영상" presentation="thumbnail" />);
    expect(posterless).not.toContain('<video');
    expect(posterless).toContain('aria-label="영상"');
    const audio = renderToStaticMarkup(
      <AssetMedia url="https://example.org/song.mp3" presentation="thumbnail" />);
    expect(audio).not.toContain('<audio');
  });
});

describe('ResourceLinks', () => {
  it('plays video/audio resources inline and keeps other resources as links', () => {
    const html = renderToStaticMarkup(<ResourceLinks resources={[
      { label: '발표 영상', url: `${cloud}/video/upload/v1/talk.mp4` },
      { label: '녹음', url: 'https://example.org/talk.mp3' },
      { label: '슬라이드', url: 'https://example.org/slides.pdf' },
      { label: '외부 글', url: 'https://example.org/post' },
    ]} />);
    expect(html).toContain('<video');
    expect(html).toContain('<figcaption>발표 영상</figcaption>');
    expect(html).toContain('<audio');
    expect(html).toContain('href="https://example.org/slides.pdf"');
    expect(html).toContain('href="https://example.org/post"');
  });

  it('plain variant keeps the session link grammar for non-media', () => {
    const html = renderToStaticMarkup(<ResourceLinks variant="plain" resources={[
      { label: '자료 링크', url: 'https://example.org/post' },
    ]} />);
    expect(html).toContain('자료 링크 ↗');
  });
});
