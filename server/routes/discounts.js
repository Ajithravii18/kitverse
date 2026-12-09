import express from 'express';
import { Discount } from '../models.js';
import { requireAdmin } from '../middleware/auth.js';

const router = express.Router();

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
    const { code, subtotal } = req.body;
    const discount = await Discount.findOne({ code: code.toUpperCase(), active: true });
    
    if (!discount) return res.status(404).json({ error: 'Invalid or expired code' });
    if (discount.expiry && discount.expiry < new Date()) return res.status(400).json({ error: 'Code expired' });
    if (discount.usageLimit && discount.usedCount >= discount.usageLimit) return res.status(400).json({ error: 'Code usage limit reached' });
    if (discount.minSpend && subtotal < discount.minSpend) return res.status(400).json({ error: `Minimum spend is ₹${discount.minSpend / 100}` });
    
    let amount = 0;
    if (discount.type === 'fixed') {
      amount = discount.value;
    } else if (discount.type === 'percentage') {
      amount = Math.round(subtotal * (discount.value / 100));
    }
    
    res.json({ success: true, discountAmount: amount, code: discount.code });
  } catch (err) { next(err); }
});

export default router;
