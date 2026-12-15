import { WaffleGridIcon } from './Icons';

interface BrandLogoProps {
  name: string;
}

export function BrandLogo({ name }: BrandLogoProps) {
  return (
    <a href="#top" className="dh-brand" aria-label={`${name} home`}>
      <span className="dh-brand__mark" aria-hidden="true">
        <WaffleGridIcon width={20} height={20} />
      </span>
      <span className="dh-brand__name">{name}</span>
    </a>
  );
}
