import { useState, useEffect } from 'react';
import { sizes } from '../../../shared/catalog.js';
import { stockFor } from '../../../shared/inventory.js';
import { money } from '../format.js';
import Modal from './Modal.jsx';
import ProductImage from './ProductImage.jsx';

const productTypeLabels = {
  jersey: 'Jersey',
  shorts: 'Shorts',
  'track-pants': 'Track Pants',
  'collar-tshirt': 'Collar Tee',
};

export default function ProductDetailModal({ product, products = [], onSelectRelated, onClose, onAdd, demo, cart }) {
  const [selectedSize, setSelectedSize] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [showSizeGuide, setShowSizeGuide] = useState(false);
  const [activeIdx, setActiveIdx] = useState(0);
  const [zoomed, setZoomed] = useState(false);
  const [zoomOrigin, setZoomOrigin] = useState('50% 50%');
  const [error, setError] = useState('');
  const [cms, setCms] = useState(null);

  useEffect(() => {
    fetch('/api/content?keys=shipping-info,returns-info,size-guide')
      .then((r) => r.json())
      .then((data) => setCms(data.content || {}))
      .catch(() => {});
  }, []);

  useEffect(() => {
    setActiveIdx(0);
    setSelectedSize('');
    setQuantity(1);
    setZoomed(false);
    setError('');
  }, [product?.slug]);

  const images = product.images?.length ? product.images : [{ url: product.image, label: 'Product photo' }];
  const productType = product.productType || 'jersey';
  const availableStock = Object.values(product.stock || {}).reduce((total, quantity) => total + quantity, 0);
  const remaining = (size) =>
    Math.max(0, stockFor(product, size) - (cart.find((item) => item.slug === product.slug && item.size === size)?.qty || 0));
  const maxQty = selectedSize ? remaining(selectedSize) : 0;

  const updateZoomOrigin = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const clientX = e.touches && e.touches.length > 0 ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches && e.touches.length > 0 ? e.touches[0].clientY : e.clientY;
    if (clientX == null || clientY == null) return;
    const x = Math.max(0, Math.min(100, ((clientX - rect.left) / rect.width) * 100));
    const y = Math.max(0, Math.min(100, ((clientY - rect.top) / rect.height) * 100));
    setZoomOrigin(`${x}% ${y}%`);
  };

  const related = [
    ...products.filter((p) => p.team === product.team && p.slug !== product.slug),
    ...products.filter((p) => p.category === product.category && p.team !== product.team && p.slug !== product.slug),
  ].slice(0, 8);

  return (
    <Modal label={product.name} className="w-[min(1040px,94vw)]" onClose={onClose}>
      <div className="bg-paper text-ink">
        {/* Top Utility Strip */}
        <div className="flex items-center justify-between px-6 py-3.5 border-b border-ink/10 text-xs uppercase tracking-[0.14em] text-ink-muted font-semibold pr-14">
          <span>Kitverse · Product Dossier</span>
          <span>{demo ? 'Preview Edition' : 'Live Archive'}</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2">
          {/* Left: Studio Vitrine Image Stage */}
          <div className="bg-stone p-6 sm:p-8 flex flex-col justify-between border-b md:border-b-0 md:border-r border-ink/10">
            <div className="flex items-center justify-between text-xs uppercase tracking-[0.12em] text-ink-muted font-semibold mb-4">
              <span>{productTypeLabels[productType] || 'Apparel'}</span>
              <span className="tabular-nums">
                {String(activeIdx + 1).padStart(2, '0')} / {String(images.length).padStart(2, '0')}
              </span>
            </div>

            <button
              type="button"
              className="relative aspect-square w-full rounded-2xl bg-gradient-to-b from-paper to-stone border border-ink/[0.06] overflow-hidden flex items-center justify-center p-6 cursor-zoom-in"
              aria-label={zoomed ? 'Zoom out' : 'Zoom product photo'}
              aria-pressed={zoomed}
              style={{ touchAction: zoomed ? 'none' : 'auto' }}
              onClick={(e) => {
                if (!zoomed) updateZoomOrigin(e);
                setZoomed(!zoomed);
              }}
              onMouseMove={(e) => {
                if (zoomed) updateZoomOrigin(e);
              }}
              onTouchMove={(e) => {
                if (zoomed) updateZoomOrigin(e);
              }}
            >
              <ProductImage
                src={images[Math.min(activeIdx, Math.max(0, images.length - 1))]?.url}
                alt={`${product.name} — ${images[Math.min(activeIdx, Math.max(0, images.length - 1))].label}`}
                className="w-full h-full object-contain mix-blend-multiply transition-transform duration-300"
                style={{ transform: zoomed ? 'scale(2.2)' : 'scale(1)', transformOrigin: zoomOrigin }}
              />
              <span className="absolute bottom-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-paper/90 border border-ink/10 text-xs uppercase tracking-[0.12em] font-semibold text-ink-muted">
                {zoomed ? 'Tap to reset' : 'Tap to inspect'}
              </span>
            </button>

            {images.length > 1 && (
              <div className="flex items-center gap-2.5 mt-4 overflow-x-auto pb-1" role="group" aria-label="Product photographs">
                {images.map((image, index) => (
                  <button
                    type="button"
                    key={image.url + index}
                    className={`w-16 h-16 rounded-xl p-1.5 bg-paper border transition-all shrink-0 cursor-pointer ${
                      activeIdx === index ? 'border-ink ring-1 ring-ink' : 'border-ink/10 opacity-70 hover:opacity-100'
                    }`}
                    aria-label={`View ${image.label}`}
                    aria-pressed={activeIdx === index}
                    onClick={() => {
                      setActiveIdx(index);
                      setZoomed(false);
                    }}
                  >
                    <ProductImage src={image.url} alt="" className="w-full h-full object-contain mix-blend-multiply" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right: Details & Size Selector */}
          <div className="p-6 sm:p-8 md:p-10 flex flex-col">
            <div className="flex flex-wrap items-center gap-2 mb-3">
              <span className="px-3 py-1 rounded-full bg-stone border border-ink/[0.08] text-xs uppercase tracking-[0.12em] font-semibold text-ink-muted">
                {product.category === 'national' ? 'National Team' : product.category === 'club' ? 'Club Team' : productTypeLabels[productType] || 'Apparel'}
              </span>
              <span className="px-3 py-1 rounded-full bg-paper border border-ink/[0.1] text-xs uppercase tracking-[0.12em] font-semibold text-ink-muted">
                {product.team || 'Kitverse Archive'}
              </span>
            </div>

            <h2 className="text-[28px] sm:text-[36px] font-semibold tracking-[-0.04em] leading-[1.05] text-ink">
              {product.name}
            </h2>

            <div className="flex items-baseline justify-between gap-4 mt-4 pb-5 border-b border-ink/10">
              <span className="text-[24px] font-semibold tracking-[-0.03em] text-ink tabular-nums">
                {money(product.price)}
              </span>
              <span className="text-[12px] text-ink-muted">
                {demo ? 'Sample preview inventory' : 'Incl. taxes · Express dispatch'}
              </span>
            </div>

            <div className="grid grid-cols-3 gap-4 py-4 border-b border-ink/10 text-[12px]">
              <div>
                <span className="block text-xs uppercase tracking-[0.12em] text-ink-muted font-semibold">Edition</span>
                <strong className="text-ink font-semibold mt-0.5 block">{product.season || 'Archive'}</strong>
              </div>
              <div>
                <span className="block text-xs uppercase tracking-[0.12em] text-ink-muted font-semibold">Quality</span>
                <strong className="text-ink font-semibold mt-0.5 block">{product.quality || productTypeLabels[productType] || 'Standard'}</strong>
              </div>
              <div>
                <span className="block text-xs uppercase tracking-[0.12em] text-ink-muted font-semibold">In Stock</span>
                <strong className="text-ink font-semibold mt-0.5 block tabular-nums">{availableStock} units</strong>
              </div>
            </div>

            <p className="text-[14px] text-ink-muted leading-relaxed mt-4">
              {product.quality === 'First copy + shorts'
                ? 'A coordinated jersey and shorts set.'
                : productType === 'jersey'
                  ? 'A football shirt selected from the KITVERSE archive.'
                  : `An archive ${productTypeLabels[productType]?.toLowerCase() || 'apparel'} piece.`}{' '}
              Choose an available size to add it to your bag.
            </p>

            <form
              className="mt-6 flex flex-col flex-1"
              onSubmit={(event) => {
                event.preventDefault();
                if (!selectedSize || maxQty < 1) {
                  setError('Choose an available size.');
                  return;
                }
                const qtyToAdd = Math.min(quantity, maxQty);
                try {
                  onAdd(product, selectedSize, qtyToAdd);
                } catch (err) {
                  setError(err.message);
                }
              }}
            >
              <fieldset>
                <div className="flex items-center justify-between mb-3">
                  <legend className="text-xs uppercase tracking-[0.14em] text-ink-muted font-semibold">
                    Choose Size
                  </legend>
                  <button
                    type="button"
                    className="text-[12px] font-medium text-ink underline underline-offset-4 hover:text-ink-muted cursor-pointer"
                    onClick={() => setShowSizeGuide(true)}
                  >
                    Sizing Guide ↗
                  </button>
                </div>

                <div className="grid grid-cols-5 gap-2">
                  {sizes.map((size) => {
                    const left = remaining(size);
                    const active = selectedSize === size;
                    return (
                      <button
                        key={size}
                        type="button"
                        disabled={left < 1}
                        aria-pressed={active}
                        onClick={() => {
                          setSelectedSize(size);
                          setQuantity(1);
                          setError('');
                        }}
                        className={`rounded-xl border py-2.5 px-1 flex flex-col items-center justify-center transition-all cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed ${
                          active
                            ? 'bg-ink text-bone border-ink'
                            : 'bg-paper text-ink border-ink/15 hover:border-ink'
                        }`}
                      >
                        <span className="text-[13px] font-semibold">{size}</span>
                        {left === 0 ? (
                          <span className="text-xs uppercase tracking-wider opacity-70 mt-0.5">Out</span>
                        ) : (
                          left < 5 && <span className="text-xs uppercase tracking-wider opacity-70 mt-0.5">{left} left</span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </fieldset>

              <div className="mt-5 flex items-center justify-between gap-4">
                <div>
                  <span className="block text-xs uppercase tracking-[0.14em] text-ink-muted font-semibold">
                    Quantity
                  </span>
                  {selectedSize && maxQty > 0 && (
                    <span className="text-xs text-ink-muted tabular-nums">
                      {maxQty} available in {selectedSize}
                    </span>
                  )}
                </div>

                <div className="inline-flex items-center rounded-xl border border-ink/15 bg-paper h-11">
                  <button
                    type="button"
                    aria-label="Decrease quantity"
                    disabled={!selectedSize || maxQty < 1 || quantity <= 1}
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="w-10 h-full flex items-center justify-center text-[16px] font-medium text-ink hover:bg-stone rounded-l-xl transition-colors disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                  >
                    −
                  </button>
                  <span
                    className="w-10 text-center text-[13px] font-semibold text-ink tabular-nums select-none"
                    aria-live="polite"
                  >
                    {selectedSize ? Math.min(quantity, Math.max(1, maxQty)) : 1}
                  </span>
                  <button
                    type="button"
                    aria-label="Increase quantity"
                    disabled={!selectedSize || maxQty < 1 || quantity >= maxQty}
                    onClick={() => setQuantity((q) => Math.min(maxQty, q + 1))}
                    className="w-10 h-full flex items-center justify-center text-[16px] font-medium text-ink hover:bg-stone rounded-r-xl transition-colors disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                  >
                    +
                  </button>
                </div>
              </div>

              {demo && (
                <p className="mt-3 text-[12px] text-ink-muted">
                  Preview stock only. Orders are not enabled in preview mode.
                </p>
              )}
              {error && (
                <p className="mt-3 text-[13px] text-red-700 font-medium" role="alert">
                  {error}
                </p>
              )}

              <button
                className="w-full h-[50px] rounded-[54px] bg-ink hover:bg-ink text-bone text-[13px] font-semibold uppercase tracking-[0.08em] mt-6 transition-all disabled:opacity-40 disabled:cursor-not-allowed active:scale-[0.98] cursor-pointer flex items-center justify-center gap-2"
                type="submit"
                disabled={!selectedSize || maxQty < 1}
              >
                <span>{quantity > 1 && selectedSize ? `Add ${Math.min(quantity, maxQty)} to Bag` : 'Add to Bag'}</span>
                <span>+</span>
              </button>

              {cms && (cms['shipping-info']?.isActive !== false || cms['returns-info']?.isActive !== false) && (
                <div className="mt-6 flex flex-col gap-2 border-t border-ink/10 pt-5">
                  {cms['shipping-info']?.isActive !== false && cms['shipping-info']?.title && (
                    <details className="group border-b border-ink/10 pb-3 cursor-pointer">
                      <summary className="text-[12px] uppercase tracking-[0.1em] text-ink font-semibold flex justify-between items-center list-none outline-none">
                        <span>{cms['shipping-info'].title}</span>
                        <span className="text-ink-muted group-open:rotate-45 transition-transform">+</span>
                      </summary>
                      <p className="mt-2 text-[13px] leading-relaxed text-ink-muted">{cms['shipping-info'].content}</p>
                    </details>
                  )}

                  {cms['returns-info']?.isActive !== false && cms['returns-info']?.title && (
                    <details className="group border-b border-ink/10 pb-3 cursor-pointer">
                      <summary className="text-[12px] uppercase tracking-[0.1em] text-ink font-semibold flex justify-between items-center list-none outline-none">
                        <span>{cms['returns-info'].title}</span>
                        <span className="text-ink-muted group-open:rotate-45 transition-transform">+</span>
                      </summary>
                      <p className="mt-2 text-[13px] leading-relaxed text-ink-muted">{cms['returns-info'].content}</p>
                    </details>
                  )}
                </div>
              )}
            </form>
          </div>
        </div>

        {/* Related Products */}
        {related.length > 0 && (
          <div className="p-6 sm:p-8 bg-stone border-t border-ink/10">
            <h3 className="text-xs uppercase tracking-[0.14em] text-ink-muted font-semibold mb-4">
              More From The Archive
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
              {related.slice(0, 4).map((p) => (
                <button
                  key={p.slug}
                  type="button"
                  onClick={() => onSelectRelated && onSelectRelated(p)}
                  className="group text-left bg-paper rounded-xl p-3 border border-ink/[0.08] hover:border-ink/30 transition-all cursor-pointer"
                >
                  <div className="aspect-square rounded-lg bg-stone p-3 mb-2.5 flex items-center justify-center overflow-hidden">
                    <ProductImage src={p.image} alt={p.name} className="w-full h-full object-contain mix-blend-multiply group-hover:scale-105 transition-transform" />
                  </div>
                  <span className="block text-xs uppercase tracking-[0.1em] text-ink-muted truncate">{p.team}</span>
                  <strong className="block text-[13px] font-semibold text-ink truncate mt-0.5">{p.name}</strong>
                  <span className="block text-[13px] font-semibold text-ink tabular-nums mt-1">{money(p.price)}</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {showSizeGuide && (
        <Modal label="Sizing guide" className="w-[min(480px,92vw)] p-6 sm:p-8" onClose={() => setShowSizeGuide(false)}>
          <h2 className="text-[24px] font-semibold tracking-[-0.03em] text-ink mb-3 pr-8">Find your fit</h2>
          <p className="text-[14px] text-ink-muted leading-relaxed mb-4">
            Size labels can vary slightly between player-issue and fan-grade cuts. Follow these steps to pick your fit:
          </p>
          <ol className="list-decimal pl-5 space-y-2 text-[14px] text-ink-muted mb-4">
            <li>Lay a well-fitting shirt flat and measure across the chest, from armpit to armpit.</li>
            <li>Measure its length from the highest shoulder point to the hem.</li>
            <li>Player version cuts are athletic/slim; size up one if you prefer a relaxed fit.</li>
          </ol>
        </Modal>
      )}
    </Modal>
  );
}
