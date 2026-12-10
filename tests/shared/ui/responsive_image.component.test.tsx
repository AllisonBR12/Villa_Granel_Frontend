import { render } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ResponsiveImage } from '@/shared/ui/responsive_image.component';

const image_props = vi.hoisted(() => ({
  current: undefined as Record<string, unknown> | undefined,
}));

vi.mock('next/image', () => ({
  default: (props: Record<string, unknown>) => {
    image_props.current = props;
    return null;
  },
}));

describe('ResponsiveImage', () => {
  beforeEach(() => {
    image_props.current = undefined;
  });

  it('uses lazy loading and default responsive sizes', () => {
    render(
      <ResponsiveImage
        src="/producto.png"
        alt="Almendras"
        width={400}
        height={400}
      />,
    );

    expect(image_props.current).toMatchObject({
      src: '/producto.png',
      alt: 'Almendras',
      width: 400,
      height: 400,
      loading: 'lazy',
      preload: false,
      sizes: '(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw',
    });
  });

  it('preloads above-the-fold images and disables lazy loading', () => {
    render(
      <ResponsiveImage
        src="/hero.png"
        alt="Portada"
        width={1200}
        height={900}
        above_the_fold
      />,
    );

    expect(image_props.current?.preload).toBe(true);
    expect(image_props.current?.loading).toBeUndefined();
    expect(image_props.current?.fetchPriority).toBe('high');
  });

  it('allows overriding responsive sizes', () => {
    render(
      <ResponsiveImage
        src="/hero.png"
        alt="Portada"
        width={1200}
        height={900}
        sizes="(max-width: 640px) 100vw, 45vw"
      />,
    );

    expect(image_props.current?.sizes).toBe('(max-width: 640px) 100vw, 45vw');
  });
});
