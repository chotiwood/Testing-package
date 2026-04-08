import { useState, useRef, useEffect, type ReactNode } from 'react';

export type TooltipPosition = 'top' | 'bottom' | 'left' | 'right';

export interface TooltipProps {
  content: string;
  position?: TooltipPosition;
  children: ReactNode;
}

const ARROW_SIZE = 6;

export function Tooltip({ content, position = 'top', children }: TooltipProps) {
  const [visible, setVisible] = useState(false);
  const [coords, setCoords] = useState({ top: 0, left: 0 });
  const triggerRef = useRef<HTMLDivElement>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!visible || !triggerRef.current || !tooltipRef.current) return;

    const trigger = triggerRef.current.getBoundingClientRect();
    const tooltip = tooltipRef.current.getBoundingClientRect();
    const gap = ARROW_SIZE + 4;

    let top = 0;
    let left = 0;

    switch (position) {
      case 'top':
        top = -(tooltip.height + gap);
        left = (trigger.width - tooltip.width) / 2;
        break;
      case 'bottom':
        top = trigger.height + gap;
        left = (trigger.width - tooltip.width) / 2;
        break;
      case 'left':
        top = (trigger.height - tooltip.height) / 2;
        left = -(tooltip.width + gap);
        break;
      case 'right':
        top = (trigger.height - tooltip.height) / 2;
        left = trigger.width + gap;
        break;
    }

    setCoords({ top, left });
  }, [visible, position]);

  return (
    <div
      ref={triggerRef}
      className="asd-tooltip-trigger"
      onMouseEnter={() => setVisible(true)}
      onMouseLeave={() => setVisible(false)}
      onFocus={() => setVisible(true)}
      onBlur={() => setVisible(false)}
    >
      {children}
      <div
        ref={tooltipRef}
        role="tooltip"
        className="asd-tooltip"
        style={{
          top: coords.top,
          left: coords.left,
          opacity: visible ? 1 : 0,
        }}
      >
        {content}
        <div className={`asd-tooltip-arrow asd-tooltip-arrow--${position}`} />
      </div>
    </div>
  );
}
