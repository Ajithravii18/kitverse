import { randomBytes } from 'node:crypto';

const SHIPROCKET_BASE = 'https://apiv2.shiprocket.in/v1/external';

let cachedToken = null;
let tokenExpiresAt = 0;
let cachedPickupLocation = null;

async function getPickupLocation(token) {
  if (process.env.SHIPROCKET_PICKUP_LOCATION) return process.env.SHIPROCKET_PICKUP_LOCATION;
  if (cachedPickupLocation) return cachedPickupLocation;
  try {
    const res = await fetch(`${SHIPROCKET_BASE}/settings/company/pickup`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await res.json().catch(() => ({}));
    const list = data?.data?.shipping_address;
    if (Array.isArray(list) && list.length > 0) {
      const primary = list.find((p) => Number(p.is_primary_location) === 1) || list[0];
      if (primary?.pickup_location) {
        cachedPickupLocation = primary.pickup_location;
        return cachedPickupLocation;
      }
    }
  } catch {
    // Fall back to 'Primary'
  }
  return 'Primary';
}

export function isShiprocketConfigured() {
  return Boolean(process.env.SHIPROCKET_EMAIL && process.env.SHIPROCKET_PASSWORD);
}

async function getShiprocketToken() {
  if (!isShiprocketConfigured()) return null;
  if (cachedToken && Date.now() < tokenExpiresAt) return cachedToken;

  const res = await fetch(`${SHIPROCKET_BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: process.env.SMTP_SHIPROCKET_EMAIL || process.env.SHIPROCKET_EMAIL,
      password: process.env.SHIPROCKET_PASSWORD,
    }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.token) {
    throw new Error(data.message || 'Shiprocket authentication failed.');
  }
  cachedToken = data.token;
  // Shiprocket tokens last 10 days; refresh every 24h
  tokenExpiresAt = Date.now() + 24 * 60 * 60 * 1000;
  return cachedToken;
}

export function isValidIndianPostcode(postcode) {
  return /^[1-9][0-9]{5}$/.test(String(postcode || '').trim());
}

function getZoneFromPostcode(postcode) {
  const firstDigit = Number(String(postcode).trim()[0]);
  // Metro / South-West / North hubs estimate
  if ([1, 4, 5, 6].includes(firstDigit)) {
    return { zone: 'Metro & Tier-1', standardDays: '3–4 business days', expressDays: '1–2 business days', baseFee: 9900 };
  }
  if ([2, 3, 7].includes(firstDigit)) {
    return { zone: 'National Surface/Air', standardDays: '4–5 business days', expressDays: '2–3 business days', baseFee: 14900 };
  }
  return { zone: 'Remote & Northeast', standardDays: '5–7 business days', expressDays: '3–4 business days', baseFee: 17900 };
}

export const FLAT_STANDARD_SHIPPING_FEE = 4000; // ₹40 flat standard shipping
export const DEFAULT_COD_FEE = 4900; // ₹49 COD handling fee

export function calculateShippingFee({ postcode, subtotal = 0, method = 'standard' }) {
  if (method === 'express') return 24900; // ₹249 Express Air
  if (subtotal >= 150000) return 0; // Free standard shipping >= ₹1,500
  return FLAT_STANDARD_SHIPPING_FEE;
}

export async function checkServiceability({ postcode, subtotal = 0, weightKg = 0.45 }) {
  const cleanPin = String(postcode || '').trim();
  if (!isValidIndianPostcode(cleanPin)) {
    return {
      serviceable: false,
      postcode: cleanPin,
      error: 'Enter a valid 6-digit Indian pincode.',
      options: [],
      codAvailable: false,
      codFee: 0,
    };
  }

  const pickupPin = process.env.SHIPROCKET_PICKUP_PINCODE || '682001';

  // Live Shiprocket API if credentials are configured
  if (isShiprocketConfigured()) {
    try {
      const token = await getShiprocketToken();
      const url = `${SHIPROCKET_BASE}/courier/serviceability/?pickup_postcode=${encodeURIComponent(pickupPin)}&delivery_postcode=${encodeURIComponent(cleanPin)}&weight=${weightKg}&cod=1`;
      const res = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
      const data = await res.json().catch(() => ({}));
      const companies = data?.data?.available_courier_companies || [];
      if (res.ok && companies.length === 0) {
        return {
          serviceable: false,
          provider: 'shiprocket',
          postcode: cleanPin,
          error: data?.message || 'Delivery is not available for this pincode.',
          options: [],
          codAvailable: false,
          codFee: 0,
        };
      }
      if (res.ok && companies.length > 0) {
        const freightInPaise = (c) => Math.round(Number(c.freight_charge ?? c.rate ?? 0) * 100);
        const fastest = [...companies].sort(
          (a, b) => Number(a.estimated_delivery_days) - Number(b.estimated_delivery_days) || freightInPaise(a) - freightInPaise(b)
        )[0];
        const cheapest = [...companies].sort((a, b) => freightInPaise(a) - freightInPaise(b))[0];
        const standardFee = subtotal >= 150000 ? 0 : FLAT_STANDARD_SHIPPING_FEE;
        const expressFee = freightInPaise(fastest);
        const codCouriers = companies.filter((c) => Number(c.cod) === 1);
        const codAvailable = codCouriers.length > 0;
        const rawCodCharge = Number(codCouriers[0]?.cod_charges || 0);
        const codFee = codAvailable ? Math.max(DEFAULT_COD_FEE, Math.round(rawCodCharge * 100)) : 0;

        return {
          serviceable: true,
          provider: 'shiprocket',
          postcode: cleanPin,
          zone: cheapest.courier_name,
          codAvailable,
          codFee,
          options: [
            {
              id: 'standard',
              label: `Standard (${cheapest.courier_name})`,
              eta: `${cheapest.estimated_delivery_days} business days`,
              fee: standardFee,
              courierId: cheapest.courier_company_id,
            },
            {
              id: 'express',
              label: `Express Air (${fastest.courier_name})`,
              eta: `${fastest.estimated_delivery_days} business days`,
              fee: expressFee,
              courierId: fastest.courier_company_id,
            },
          ],
        };
      }
    } catch {
      // Fallback gracefully to built-in zone matrix if external API is unreachable
    }
  }

  const zoneInfo = getZoneFromPostcode(cleanPin);
  const standardFee = subtotal >= 150000 ? 0 : FLAT_STANDARD_SHIPPING_FEE;

  return {
    serviceable: true,
    provider: 'kitverse-dispatch',
    postcode: cleanPin,
    zone: zoneInfo.zone,
    codAvailable: true,
    codFee: DEFAULT_COD_FEE,
    options: [
      {
        id: 'standard',
        label: 'Standard Archive Dispatch',
        eta: zoneInfo.standardDays,
        fee: standardFee,
        courier: 'Delhivery Surface',
      },
      {
        id: 'express',
        label: 'Express Matchday Air',
        eta: zoneInfo.expressDays,
        fee: 24900,
        courier: 'Blue Dart Air',
      },
    ],
  };
}

export async function createShipment(order) {
  const customer = order.customer || {};
  const isExpress = (order.shippingFee || 0) >= 24900;

  if (isShiprocketConfigured()) {
    const token = await getShiprocketToken();
    const orderItems = (order.lines || []).map((line) => ({
      name: `${line.name} (${line.size})`,
      sku: `${line.slug}-${line.size}`,
      units: line.qty,
      selling_price: Math.round(line.price / 100),
    }));

    const pickupLocation = await getPickupLocation(token);
    const payload = {
      order_id: order.orderRef,
      order_date: new Date(order.createdAt || Date.now()).toISOString().slice(0, 16).replace('T', ' '),
      pickup_location: pickupLocation,
      billing_customer_name: customer.firstName,
      billing_last_name: customer.lastName,
      billing_address: `${customer.streetAddress}${customer.apartment ? ', ' + customer.apartment : ''}`,
      billing_city: customer.city,
      billing_pincode: customer.postcode,
      billing_state: customer.state,
      billing_country: customer.country || 'India',
      billing_email: customer.email,
      billing_phone: customer.phone,
      shipping_is_billing: true,
      order_items: orderItems,
      payment_method: order.paymentMethod === 'cod' ? 'COD' : 'Prepaid',
      sub_total: Math.round((order.total || 0) / 100),
      length: 32,
      breadth: 24,
      height: 5,
      weight: Math.max(0.3, (order.lines || []).reduce((s, l) => s + l.qty * 0.25, 0)),
    };

    const createRes = await fetch(`${SHIPROCKET_BASE}/orders/create/adhoc`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
    });
    const created = await createRes.json().catch(() => ({}));
    if (!createRes.ok || !created.shipment_id) {
      const fieldErrors = created.errors && typeof created.errors === 'object'
        ? Object.entries(created.errors).map(([k, v]) => `${k}: ${Array.isArray(v) ? v.join(', ') : v}`).join('; ')
        : '';
      const msg = [created.message || 'Shiprocket order creation failed.', fieldErrors].filter(Boolean).join(' — ');
      throw new Error(msg);
    }

    const awbRes = await fetch(`${SHIPROCKET_BASE}/courier/assign/awb`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ shipment_id: created.shipment_id }),
    });
    const awbData = await awbRes.json().catch(() => ({}));
    const assigned = awbData?.response?.data || {};
    const awbCode = assigned.awb_code || `SR-${created.shipment_id}`;
    const courierName = assigned.courier_name || 'Shiprocket Express';

    return {
      provider: 'shiprocket',
      shipmentId: String(created.shipment_id),
      courier: courierName,
      trackingNumber: awbCode,
      trackingUrl: `https://shiprocket.co/tracking/${encodeURIComponent(awbCode)}`,
    };
  }

  // Built-in local/dev dispatch generator
  const courier = isExpress ? 'Blue Dart Air' : 'Delhivery Express';
  const prefix = isExpress ? 'BD' : 'DLV';
  const trackingNumber = `${prefix}${Date.now().toString().slice(-6)}${randomBytes(2).toString('hex').toUpperCase()}`;
  return {
    provider: 'kitverse-dispatch',
    courier,
    trackingNumber,
    trackingUrl: `/profile?track=${encodeURIComponent(order.orderRef)}`,
  };
}

function buildOrderMilestones(order) {
  return [
    {
      key: 'confirmed',
      label: 'Order Confirmed',
      done: ['paid', 'cod_pending', 'partially_refunded', 'refunded'].includes(order.paymentStatus),
      at: order.paidAt || order.createdAt,
    },
    {
      key: 'packed',
      label: 'Packed at Archive',
      done: Boolean(order.shipping?.packedAt || ['shipped', 'delivered'].includes(order.fulfilmentStatus)),
      at: order.shipping?.packedAt || null,
    },
    {
      key: 'shipped',
      label: 'Dispatched with Courier',
      done: ['shipped', 'delivered'].includes(order.fulfilmentStatus),
      at: order.shipping?.dispatchedAt || null,
    },
    {
      key: 'delivered',
      label: 'Delivered',
      done: order.fulfilmentStatus === 'delivered',
      at: order.shipping?.deliveredAt || null,
    },
  ];
}

export async function trackShipment(order) {
  const milestones = buildOrderMilestones(order);
  const awb = order?.shipping?.trackingNumber;
  if (isShiprocketConfigured() && awb && !awb.startsWith('BD') && !awb.startsWith('DLV')) {
    try {
      const token = await getShiprocketToken();
      const endpoint = awb.startsWith('SR-')
        ? `${SHIPROCKET_BASE}/courier/track/shipment/${encodeURIComponent(awb.slice(3))}`
        : `${SHIPROCKET_BASE}/courier/track/awb/${encodeURIComponent(awb)}`;
      const res = await fetch(endpoint, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json().catch(() => ({}));
      const trackData = data?.tracking_data || data?.[awb.replace(/^SR-/, '')]?.tracking_data;
      if (res.ok && trackData) {
        const trackRow = trackData.shipment_track?.[0] || {};
        return {
          provider: 'shiprocket',
          currentStatus: trackRow.current_status || order.fulfilmentStatus,
          resolvedAwb: trackRow.awb_code || null,
          resolvedCourier: trackRow.courier_name || null,
          etd: trackData.etd || trackRow.edd || null,
          milestones,
          scans: (trackData.shipment_track_activities || []).map((a) => ({
            date: a.date,
            activity: a.activity,
            location: a.location,
          })),
        };
      }
    } catch {
      // Fall back to internal milestones
    }
  }

  return {
    provider: 'kitverse-dispatch',
    currentStatus: order.fulfilmentStatus || order.paymentStatus,
    milestones,
    scans: [],
  };
}

export async function syncShiprocketOrder(orderDoc, orderService) {
  const live = await trackShipment(orderDoc);
  if (live.provider !== 'shiprocket' || orderDoc.fulfilmentStatus !== 'shipped') {
    return live;
  }

  let dirty = false;
  if (live.resolvedAwb && orderDoc.shipping?.trackingNumber?.startsWith('SR-')) {
    orderDoc.shipping.trackingNumber = live.resolvedAwb;
    orderDoc.shipping.trackingUrl = `https://shiprocket.co/tracking/${encodeURIComponent(live.resolvedAwb)}`;
    if (live.resolvedCourier) orderDoc.shipping.courier = live.resolvedCourier;
    dirty = true;
  }

  const statusText = String(live.currentStatus || '').trim();
  const statusLower = statusText.toLowerCase();
  if (statusLower.includes('delivered')) {
    if (dirty) await orderDoc.save();
    if (orderService) {
      await orderService.deliver(orderDoc._id, { adminUser: undefined });
      orderDoc.fulfilmentStatus = 'delivered';
      if (orderDoc.paymentStatus === 'cod_pending') orderDoc.paymentStatus = 'paid';
      if (orderDoc.shipping) orderDoc.shipping.deliveredAt = new Date();
      live.milestones = buildOrderMilestones(orderDoc);
    }
  } else if (statusText && statusText !== 'shipped') {
    const nextDetails = `${orderDoc.shipping?.courier || 'Shiprocket'}: ${statusText}${orderDoc.shipping?.trackingNumber ? ` (${orderDoc.shipping.trackingNumber})` : ''}`;
    if (orderDoc.trackingDetails !== nextDetails) {
      orderDoc.trackingDetails = nextDetails;
      dirty = true;
    }
    if (dirty) await orderDoc.save();
  } else if (dirty) {
    await orderDoc.save();
  }

  return live;
}

export async function syncAllShippedOrders(OrderModel, orderService) {
  if (!isShiprocketConfigured() || !OrderModel || !orderService) return 0;
  const active = await OrderModel.find({
    fulfilmentStatus: 'shipped',
    'shipping.trackingNumber': { $exists: true, $nin: ['', null] },
  }).limit(25);
  let synced = 0;
  for (const orderDoc of active) {
    try {
      await syncShiprocketOrder(orderDoc, orderService);
      synced += 1;
    } catch {
      // Continue syncing remaining orders
    }
  }
  return synced;
}
