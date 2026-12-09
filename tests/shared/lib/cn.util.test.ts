import { describe, expect, it } from 'vitest';
import { cn } from '@/shared/lib/cn.util';

describe('cn', () => {
  it('joins class names', () => {
    expect(cn('px-2', 'text-sm')).toBe('px-2 text-sm');
  });

  it('ignores falsy values', () => {
    expect(cn('px-2', false && 'hidden', undefined, null)).toBe('px-2');
  });

  it('resolves conflicting Tailwind classes (last wins)', () => {
    expect(cn('px-2', 'px-4')).toBe('px-4');
  });
});
