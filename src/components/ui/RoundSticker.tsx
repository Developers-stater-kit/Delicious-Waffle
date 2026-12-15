import { useId } from 'react';
import { WaffleGridIcon } from './Icons';

interface RoundStickerProps {
  text: string;
  className?: string;
}

export function RoundSticker({ text, className = '' }: RoundStickerProps) {
  const pathId = useId();
  return (
    <div className={`dh-sticker ${className}`} aria-hidden="true">
      <svg className="dh-sticker__svg" viewBox="0 0 140 140">
        <defs>
          <path
            id={pathId}
            d="M 70,70 m -48,0 a 48,48 0 1,1 96,0 a 48,48 0 1,1 -96,0"
          />
        </defs>
        <text
          fill="currentColor"
          fontSize="11.2"
          fontWeight="700"
          letterSpacing="2.4"
          fontFamily="var(--font-space-grotesk), sans-serif"
        >
          <textPath href={`#${pathId}`}>{text}</textPath>
        </text>
      </svg>
      <div className="dh-sticker__center">
        <WaffleGridIcon width={26} height={26} />
      </div>
    </div>
  );
}
