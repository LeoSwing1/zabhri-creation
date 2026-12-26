/** Couriers used for Indian domestic delivery, with their tracking pages. */
export const COURIERS: { name: string; track: (awb: string) => string }[] = [
  { name: 'Delhivery',      track: (a) => `https://www.delhivery.com/track/package/${a}` },
  { name: 'Blue Dart',      track: (a) => `https://www.bluedart.com/web/guest/trackdartresult?trackFor=0&trackNo=${a}` },
  { name: 'DTDC',           track: (a) => `https://www.dtdc.in/tracking/shipment-tracking.asp?strCnno=${a}` },
  { name: 'Xpressbees',     track: (a) => `https://www.xpressbees.com/shipment/tracking?awb=${a}` },
  { name: 'Ecom Express',   track: (a) => `https://ecomexpress.in/tracking/?awb_field=${a}` },
  { name: 'Shadowfax',      track: (a) => `https://tracker.shadowfax.in/#/tracking/${a}` },
  { name: 'India Post',     track: (a) => `https://www.indiapost.gov.in/_layouts/15/DOP.Portal.Tracking/TrackConsignment.aspx?cn=${a}` },
  { name: 'Shiprocket',     track: (a) => `https://shiprocket.co/tracking/${a}` },
  { name: 'Amazon Shipping', track: (a) => `https://ship.amazon.in/track?trackingId=${a}` },
];

/** Best-guess tracking link for a courier and AWB. */
export function trackingLink(courier: string | null, awb: string | null): string | null {
  if (!courier || !awb) return null;
  const match = COURIERS.find((c) => c.name.toLowerCase() === courier.trim().toLowerCase());
  return match ? match.track(awb.trim()) : null;
}

export const COURIER_NAMES = COURIERS.map((c) => c.name);
