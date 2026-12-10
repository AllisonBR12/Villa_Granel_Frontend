import Image, { type ImageProps } from 'next/image';

type responsive_image_props = Omit<
  ImageProps,
  'priority' | 'loading' | 'preload' | 'fetchPriority'
> & { above_the_fold?: boolean };

const DEFAULT_SIZES =
  '(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw';

export function ResponsiveImage({
  alt,
  sizes = DEFAULT_SIZES,
  above_the_fold = false,
  ...props
}: responsive_image_props) {
  return (
    <Image
      {...props}
      alt={alt}
      sizes={sizes}
      loading={above_the_fold ? undefined : 'lazy'}
      preload={above_the_fold}
      fetchPriority={above_the_fold ? 'high' : undefined}
    />
  );
}
