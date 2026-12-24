'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import type { Studio } from '@/lib/studio'
import { focusRing } from '@/lib/interaction'
import { cn } from '@/lib/utils'
import { container } from '@/services/app/_components'
import { menu } from './menu'

const link = cn('flex min-h-11 items-center text-label underline-offset-8 hover:underline', focusRing)

/**
 * 홈에서는 사진 위에 메뉴만 얹는다. 이름은 사진 아래 눈금 끝에 있다.
 * 다른 화면에서는 이름에서 가는 선이 뻗어 메뉴까지 이어진다. 첫 화면의 눈금과 같은 모양이다.
 */
export function Header({ studio }: { studio: Studio }) {
  const pathname = usePathname()
  const home = pathname === '/'
  return (
    <header className={cn('z-sticky', home ? 'absolute inset-x-0 top-0 text-[#17181a] transition-colors duration-slow group-has-data-[dark=true]/shell:text-white' : 'sticky top-0 bg-background')}>
      <div className={cn(container, 'flex h-15 items-center gap-6 md:h-20 lg:gap-10')}>
        {home ? <span className="flex-1" /> : (
          <>
            <Link href="/" aria-label={`${studio.name} ${studio.koreanName} 첫 화면`} className={cn('wide flex min-h-11 items-center text-[1.25rem] leading-none tracking-[0.02em] md:text-[1.5rem]', focusRing)}>{studio.name}</Link>
            <span aria-hidden="true" className="h-px flex-1 bg-foreground" />
          </>
        )}
        <nav aria-label="주요 메뉴">
          <ul className="flex gap-7 lg:gap-9">
            {menu.map(({ href, label }) => (
              <li key={href} className="max-md:hidden">
                <Link href={href} aria-current={pathname === href ? 'page' : undefined} className={cn(link, pathname === href && 'underline decoration-1')}>{label}</Link>
              </li>
            ))}
            <li><Link href="/booking" aria-current={pathname === '/booking' ? 'page' : undefined} className={cn(link, pathname === '/booking' && 'underline decoration-1')}>예약 확인</Link></li>
          </ul>
        </nav>
        <Link href="/reserve" className={cn('hidden h-11 items-center bg-[#17181a] px-6 text-label font-medium text-white transition-colors hover:bg-primary-strong md:flex', home && 'group-has-data-[dark=true]/shell:bg-white group-has-data-[dark=true]/shell:text-[#17181a]', focusRing)}>예약</Link>
      </div>
    </header>
  )
}
