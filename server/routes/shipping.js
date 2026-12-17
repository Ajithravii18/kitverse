import express from 'express';
import { timingSafeEqual } from 'node:crypto';
import { Order } from '../models.js';
import { checkDb } from '../middleware/db.js';
import { requireAdmin, requireCustomer } from '../middleware/auth.js';
import { checkServiceability, createShipment, syncShiprocketOrder } from '../utils/shipping.js';

const router = express.Router();

// 1. Live Pincode Serviceability & Shipping Rates
router.get('/shipping/serviceability', async (req, res, next) => {
  try {
    const postcode = req.query.postcode || '';
    const subtotal = Number(req.query.subtotal || 0);
    const weightKg = Number(req.query.weightKg || 0.45);
    const result = await checkServiceability({ postcode, subtotal, weightKg });
    res.status(result.serviceable ? 200 : 400).json(result);
  } catch (err) {
    next(err);
  }
});

// 2. Admin One-Click Automated Dispatch via Shipping API
router.post('/admin/orders/:id/dispatch-auto', checkDb, requireAdmin, async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ error: 'Order not found.' });
    if (!['paid', 'cod_pending'].includes(order.paymentStatus)) {
      return res.status(409).json({ error: 'Only paid or COD orders can be dispatched.' });
    }
    if (['shipped', 'delivered'].includes(order.fulfilmentStatus)) {
      return res.status(409).json({ error: 'Order is already dispatched.' });
    }

    let shipment;
    try {
      shipment = await createShipment(order);
    } catch (shipErr) {
      const msg = shipErr?.message || 'Courier dispatch failed.';
      const hint = /billing\/shipping address|pickup/i.test(msg)
        ? ' Please add a Pickup Address in your Shiprocket dashboard (Settings → Pickup Addresses).'
        : '';
      return res.status(422).json({ error: `${msg}${hint}` });
    }
    const updated = await req.app.locals.orderService.ship(req.params.id, {
      courier: shipment.courier,
      trackingNumber: shipment.trackingNumber,
      trackingUrl: shipment.trackingUrl,
      adminUser: req.session.userId,
    });

    res.json({ success: true, shipment, order: updated });
  } catch (err) {
    next(err);
  }
});

// 3. Courier Webhook (Shiprocket / Carrier Status Updates)
router.post('/shipping/webhook', async (req, res, next) => {
  try {
    const expectedToken = process.env.SHIPROCKET_WEBHOOK_TOKEN;
    if (!expectedToken) {
      return res.status(503).json({ error: 'Shipping webhook is not configured.' });
    }
    const providedToken = req.get('x-api-key') || '';
    const expectedBuf = Buffer.from(expectedToken, 'utf8');
    const providedBuf = Buffer.from(providedToken, 'utf8');
    if (expectedBuf.length !== providedBuf.length || !timingSafeEqual(expectedBuf, providedBuf)) {
      return res.status(401).json({ error: 'Invalid webhook token.' });
    }
    await new Promise((resolve, reject) => checkDb(req, res, (err) => (err ? reject(err) : resolve())));
    if (res.headersSent) return;

    const { awb, order_id: orderRef, current_status: currentStatus } = req.body || {};
    if (!awb && !orderRef) {
      return res.status(400).json({ error: 'Missing awb or order_id.' });
    }

    const query = awb ? { 'shipping.trackingNumber': awb } : { orderRef };
    const order = await Order.findOne(query);
    if (!order) return res.status(404).json({ error: 'Order not found.' });

    const statusLower = String(currentStatus || '').toLowerCase();
    if (statusLower.includes('delivered')) {
      if (order.fulfilmentStatus !== 'delivered') {
        await req.app.locals.orderService.deliver(order._id, { adminUser: undefined });
      }
    } else if (currentStatus) {
      order.trackingDetails = `${order.shipping?.courier || 'Courier'}: ${currentStatus}${awb ? ` (${awb})` : ''}`;
      order.activityHistory.push({
        action: `courier_update_${statusLower.replace(/\s+/g, '_')}`,
        timestamp: new Date(),
      });
      await order.save();
    }

    res.json({ received: true });
  } catch (err) {
    next(err);
  }
});

// 4. Live Tracking Details & Milestones (requires authenticated customer ownership)
router.get('/shipping/track/:orderRef', requireCustomer, checkDb, async (req, res, next) => {
  try {
    const order = await Order.findOne({
      orderRef: req.params.orderRef.toUpperCase(),
      userId: req.session.userId,
    });
    if (!order) return res.status(404).json({ error: 'Order not found.' });
    const live = await syncShiprocketOrder(order, req.app.locals.orderService);
    res.json({
      orderRef: order.orderRef,
      paymentStatus: order.paymentStatus,
      fulfilmentStatus: order.fulfilmentStatus,
      shipping: order.shipping || null,
      trackingDetails: order.trackingDetails,
      total: order.total,
      createdAt: order.createdAt,
      ...live,
    });
  } catch (err) {
    next(err);
  }
});

// 5. Admin On-Demand Shiprocket Sync
router.post('/admin/orders/:id/sync-tracking', checkDb, requireAdmin, async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ error: 'Order not found.' });
    const live = await syncShiprocketOrder(order, req.app.locals.orderService);
    res.json({ success: true, order, live });
  } catch (err) {
    next(err);
  }
});

export default router;
