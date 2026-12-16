'use client';

import Link from 'next/link';
import { markIntroSeen } from '@/lib/navigation/introState';
import { WaffleGridIcon } from './Icons';

interface BrandLogoProps {
  name: string;
  href?: string;
}

export function BrandLogo({ name, href = '#top' }: BrandLogoProps) {
  const content = (
    <>
      <span className="dh-brand__mark" aria-hidden="true">
        <WaffleGridIcon width={20} height={20} />
      </span>
      <span className="dh-brand__name">{name}</span>
    </>
  );

  if (href.startsWith('/')) {
    return (
      <Link
        href={href}
        className="dh-brand"
        aria-label={`${name} home`}
        onClick={() => markIntroSeen()}
      >
        {content}
      </Link>
    );
  }

  return (
    <a href={href} className="dh-brand" aria-label={`${name} home`}>
      {content}
    </a>
  );
}
