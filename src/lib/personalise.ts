import type { Personalisation } from './types';

/**
 * The personalisation fields, in one place, so the form on the product page
 * and the server that stores the order can never drift apart.
 *
 * Limits are deliberately short. Everything here ends up being made by hand on
 * a small piece, and a 200-character "engraving" is a conversation, not an
 * instruction.
 */
export const PERSONALISE_FIELDS = [
  {
    key: 'engraving' as const,
    label: 'Name or initials',
    hint: 'Goes on the piece. Up to 20 characters.',
    max: 20,
    required: true,
  },
  {
    key: 'colour' as const,
    label: 'Colour preference',
    hint: 'Leave blank and we pick what suits the design.',
    max: 40,
    required: false,
  },
  {
    key: 'occasion' as const,
    label: 'Occasion',
    hint: 'Rakhi, birthday, wedding — helps us pack it right.',
    max: 40,
    required: false,
  },
  {
    key: 'message' as const,
    label: 'Gift note',
    hint: 'Written on a card and tucked in. Up to 140 characters.',
    max: 140,
    required: false,
  },
];

export const isPersonalised = (p: Personalisation | null | undefined) =>
  !!p && Object.values(p).some((v) => typeof v === 'string' && v.trim().length > 0);

/**
 * Cleans what arrived from the browser.
 *
 * Runs on the server as well as in the form: a browser can send anything, and
 * a 10,000-character "gift note" would land in an email and on a worksheet.
 * Unknown keys are dropped rather than passed through.
 */
export function cleanPersonalisation(raw: unknown): Personalisation | null {
  if (!raw || typeof raw !== 'object') return null;
  const src = raw as Record<string, unknown>;
  const out: Personalisation = {};

  for (const f of PERSONALISE_FIELDS) {
    const v = src[f.key];
    if (typeof v !== 'string') continue;
    const trimmed = v.replace(/\s+/g, ' ').trim().slice(0, f.max);
    if (trimmed) out[f.key] = trimmed;
  }
  return isPersonalised(out) ? out : null;
}

/** One line for an email or an admin list. */
export const personalisationSummary = (p: Personalisation) =>
  PERSONALISE_FIELDS.filter((f) => p[f.key])
    .map((f) => `${f.label}: ${p[f.key]}`)
    .join(' · ');
