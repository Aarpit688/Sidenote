import { Slot } from '@radix-ui/react-slot'
import { cva, type VariantProps } from 'class-variance-authority'
import type { ComponentProps } from 'react'
import { cn } from '@/lib/utils'

const button = cva(
  'inline-flex items-center justify-center gap-2 rounded-lg text-sm font-medium motion-safe:transition-colors motion-safe:duration-120 disabled:pointer-events-none disabled:opacity-40 [&_svg]:size-4',
  {
    variants: {
      variant: {
        primary: 'bg-[var(--bg-btn-primary)] text-[var(--fg-btn-primary)] font-semibold hover:bg-[var(--bg-btn-primary-hover)]',
        secondary: 'border bg-card-elevated text-foreground hover:bg-secondary',
        ghost: 'text-muted-foreground hover:text-foreground hover:bg-[var(--bg-hover)]',
        outline: 'border border-[var(--border-strong)] bg-transparent text-foreground hover:bg-[var(--bg-hover)]',
      },
      size: {
        default: 'h-9 px-4',
        sm: 'h-8 px-3 text-xs',
        icon: 'size-8',
      },
    },
    defaultVariants: { variant: 'primary', size: 'default' },
  },
)

type Props = ComponentProps<'button'> & VariantProps<typeof button> & { asChild?: boolean }

export function Button({ asChild, variant, size, className, ...props }: Props) {
  const Component = asChild ? Slot : 'button'
  return <Component className={cn(button({ variant, size }), className)} {...props} />
}
