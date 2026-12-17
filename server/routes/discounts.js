import express from 'express';
import { Discount } from '../models.js';
import { requireAdmin } from '../middleware/auth.js';
import { products as catalogProducts } from '../../shared/catalog.js';
import { isListedProduct } from '../../shared/product.js';
import { stockFor } from '../../shared/inventory.js';
import { sizes } from '../../shared/catalog.js';
import { evaluateDiscount } from '../../shared/discount.js';

const router = express.Router();

router.get('/discounts/active', async (req, res) => {
  try {
    const mongoose = (await import('mongoose')).default;
    if (mongoose.connection.readyState !== 1) return res.json({ discount: null });
    const now = new Date();
    const candidates = await Discount.find({
      active: true,
      code: { $not: /^RVW-/ },
      $or: [{ expiry: null }, { expiry: { $exists: false } }, { expiry: { $gt: now } }],
    })
      .sort({ createdAt: -1 })
      .limit(10)
      .lean();
    const match = candidates.find((d) => !d.usageLimit || (d.usedCount || 0) < d.usageLimit) || null;
    res.json({
      discount: match
        ? {
            code: match.code,
            type: match.type,
            value: match.value,
            minSpend: match.minSpend || 0,
            expiry: match.expiry || null,
          }
        : null,
    });
  } catch {
    res.json({ discount: null });
  }
});

router.get('/admin/discounts', requireAdmin, async (req, res, next) => {
  try {
    const discounts = await Discount.find().sort({ createdAt: -1 }).lean();
    res.json({ discounts });
  } catch (err) { next(err); }
});

router.post('/admin/discounts', requireAdmin, async (req, res, next) => {
  try {
    const payload={...req.body,code:String(req.body.code||'').trim().toUpperCase()};
    if(!payload.code) return res.status(400).json({error:'Discount code is required.'});
    if(!['fixed','percentage'].includes(payload.type)) return res.status(400).json({error:'Invalid discount type.'});
    if(!Number.isFinite(Number(payload.value)) || Number(payload.value)<0) return res.status(400).json({error:'Invalid discount value.'});
    if(payload.type==='percentage' && Number(payload.value)>100) return res.status(400).json({error:'Percentage cannot exceed 100.'});
    if(payload.usageLimit!==undefined && (!Number.isInteger(Number(payload.usageLimit)) || Number(payload.usageLimit)<1)) return res.status(400).json({error:'Usage limit must be a positive integer.'});
    const discount = new Discount(payload);
    await discount.save();
    res.json({ success: true, discount });
  } catch (err) {
    if (err.code === 11000) return res.status(400).json({ error: 'Discount code already exists' });
    next(err);
  }
});

router.put('/admin/discounts/:id', requireAdmin, async (req, res, next) => {
  try {
    const payload={...req.body};
    if(payload.code!==undefined) payload.code=String(payload.code).trim().toUpperCase();
    if(payload.code==='') return res.status(400).json({error:'Discount code is required.'});
    if(payload.type!==undefined && !['fixed','percentage'].includes(payload.type)) return res.status(400).json({error:'Invalid discount type.'});
    if(payload.value!==undefined) {
      payload.value=Number(payload.value);
      if(!Number.isFinite(payload.value)||payload.value<0) return res.status(400).json({error:'Invalid discount value.'});
    }
    if(payload.type==='percentage' && payload.value!==undefined && payload.value>100) return res.status(400).json({error:'Percentage cannot exceed 100.'});
    if(payload.usageLimit!==undefined && payload.usageLimit!==null && (!Number.isInteger(Number(payload.usageLimit))||Number(payload.usageLimit)<1)) return res.status(400).json({error:'Usage limit must be a positive integer.'});
    const discount=await Discount.findByIdAndUpdate(req.params.id,payload,{new:true,runValidators:true});
    if(!discount) return res.status(404).json({error:'Discount not found.'});
    res.json({success:true,discount});
  } catch(err) {
    if(err.code===11000) return res.status(400).json({error:'Discount code already exists'});
    next(err);
  }
});

router.delete('/admin/discounts/:id', requireAdmin, async (req, res, next) => {
  try {
    const discount=await Discount.findByIdAndDelete(req.params.id);
    if(!discount) return res.status(404).json({error:'Discount not found.'});
    res.json({success:true});
  } catch(err){next(err);}
});

router.post('/checkout/validate-discount', async (req, res, next) => {
  try {
    const rawCode = typeof req.body?.code === 'string' ? req.body.code.trim().toUpperCase() : '';
    const items = Array.isArray(req.body?.items) ? req.body.items : [];
    if (!rawCode) return res.status(400).json({ error: 'Discount code is required.' });
    if (items.length === 0) return res.status(400).json({ error: 'Your bag is empty.' });

    const { hasDatabase, readProducts } = req.app.locals;
    const allProducts = hasDatabase && typeof readProducts === 'function' ? await readProducts() : catalogProducts;
    const productMap = new Map(allProducts.filter(isListedProduct).map((p) => [p.slug, p]));

    let serverSubtotal = 0;
    const verifiedLines = [];
    for (const item of items) {
      const slug = typeof item?.slug === 'string' ? item.slug.trim() : '';
      const size = typeof item?.size === 'string' ? item.size.trim() : '';
      const qty = Number(item?.qty);
      if (!slug || !sizes.includes(size) || !Number.isInteger(qty) || qty < 1) {
        return res.status(400).json({ error: 'Invalid bag item.' });
      }
      const product = productMap.get(slug);
      if (!product || !Number.isFinite(product.price) || product.price <= 0) {
        return res.status(400).json({ error: 'One or more items in your bag are unavailable.' });
      }
      if (stockFor(product, size) < qty) {
        return res.status(400).json({ error: `Insufficient stock for ${product.name} (${size}).` });
      }
      serverSubtotal += product.price * qty;
      verifiedLines.push({
        productId: product._id ? String(product._id) : undefined,
        price: product.price,
        qty,
      });
    }

    const discount = await Discount.findOne({ code: rawCode, active: true });
    const result = evaluateDiscount(discount, verifiedLines, new Date());
    if (!result.valid) {
      return res.status(result.status).json({ error: result.error });
    }

    res.json({ success: true, discountAmount: result.discountAmount, code: discount.code, subtotal: serverSubtotal });
  } catch (err) { next(err); }
});

export default router;
