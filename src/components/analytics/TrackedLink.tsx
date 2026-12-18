'use client';

import type { ComponentProps } from 'react';
import { Link } from '@/lib/i18n/navigation';
import { captureLeadEvent, type LeadEvent } from '@/lib/posthog';

type TrackedLinkProps = ComponentProps<typeof Link> & {
  /** Événement de conversion émis au clic (uniquement après consentement aux cookies). */
  event: LeadEvent;
  eventProperties?: Record<string, string>;
};

/**
 * Lien interne localisé qui émet un événement de conversion nommé au clic.
 * captureLeadEvent ne transmet rien sans consentement : aucun cookie n'est déposé avant acceptation.
 */
export default function TrackedLink({ event, eventProperties, onClick, ...props }: TrackedLinkProps) {
  return (
    <Link
      {...props}
      onClick={(e) => {
        captureLeadEvent(event, eventProperties);
        onClick?.(e);
      }}
    />
  );
}
