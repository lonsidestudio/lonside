'use client';

import type { AnchorHTMLAttributes } from 'react';
import { captureLeadEvent, type LeadEvent } from '@/lib/posthog';

type TrackedExternalLinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & {
  event: LeadEvent;
  eventProperties?: Record<string, string>;
};

export default function TrackedExternalLink({
  event,
  eventProperties,
  onClick,
  ...props
}: TrackedExternalLinkProps) {
  return (
    <a
      {...props}
      onClick={(e) => {
        captureLeadEvent(event, eventProperties);
        onClick?.(e);
      }}
    />
  );
}
