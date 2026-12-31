import { Container } from '@/components/ui/Section'
import { cn } from '@/lib/cn'

/**
 * Route loading placeholders, shown by each `loading.tsx` while a page waits
 * on data. Same gutter and column breakpoints as the real pages, so content
 * arrives without the layout jumping.
 */

function Block({ className }: { className?: string }) {
  return <div className={cn('rounded-md bg-brand-100/70 motion-safe:animate-pulse', className)} />
}

function CardGrid({ count }: { count: number }) {
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="rounded-lg border border-rule bg-white p-5">
          <Block className="aspect-[3/2] w-full" />
          <Block className="mt-4 h-5 w-3/4" />
          <Block className="mt-3 h-4 w-full" />
          <Block className="mt-2 h-4 w-2/3" />
        </div>
      ))}
    </div>
  )
}

function FormColumns() {
  return (
    <div className="grid items-start gap-8 lg:grid-cols-[1fr_360px]">
      <div className="flex flex-col gap-5">
        <Block className="h-48 w-full" />
        <Block className="h-80 w-full" />
      </div>
      <Block className="h-72 w-full" />
    </div>
  )
}

function DetailLines() {
  return (
    <div className="flex max-w-[48rem] flex-col gap-4">
      {Array.from({ length: 6 }, (_, i) => (
        <Block key={i} className={cn('h-5', i % 3 === 2 ? 'w-2/3' : 'w-full')} />
      ))}
    </div>
  )
}

export function PageSkeleton({ variant }: { variant: 'cards' | 'form' | 'detail' }) {
  return (
    <div role="status" aria-busy="true">
      <span className="sr-only">Loading</span>
      <div className="border-b border-rule bg-paper-2">
        <Container className="w-full py-14 md:py-20">
          <Block className="h-10 w-4/5 max-w-[28rem] md:h-14" />
          <Block className="mt-5 h-4 w-32" />
          <Block className="mt-5 h-5 w-full max-w-[36rem]" />
        </Container>
      </div>
      <Container className="py-10 md:py-16">
        {variant === 'cards' && <CardGrid count={6} />}
        {variant === 'form' && <FormColumns />}
        {variant === 'detail' && <DetailLines />}
      </Container>
    </div>
  )
}
