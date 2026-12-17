import rateLimit from 'express-rate-limit';

function createLoginLimiter(label) {
  return rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 10,
    skipSuccessfulRequests: true,
    standardHeaders: true,
    legacyHeaders: false,
    validate: { forwardedHeader: false },
    message: { error: `Too many ${label} login attempts. Please try again in 15 minutes.` },
  });
}

export const customerLoginLimiter = createLoginLimiter('customer');
export const adminLoginLimiter = createLoginLimiter('admin');
export const loginLimiter = customerLoginLimiter;

export const verifyLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  validate: { forwardedHeader: false },
  message: { error: 'Too many verification attempts. Please try again later.' },
});

export const otpLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  validate: { forwardedHeader: false },
  message: { error: 'Too many OTP requests from this IP. Please try again after 15 minutes.' },
});
