import { Minus, Plus, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { MenuItem, MenuVariant, formatBaht } from '../data/menu';
import { ProductImage } from './ProductImage';

interface ProductModalProps {
  item: MenuItem | null;
  onClose: () => void;
  onAddToCart: (item: MenuItem, variant: MenuVariant, quantity: number) => void;
}

export function ProductModal({ item, onClose, onAddToCart }: ProductModalProps) {
  const [selectedVariantId, setSelectedVariantId] = useState<string>('');
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    if (item) {
      setSelectedVariantId(item.variants[0]?.id ?? '');
      setQuantity(1);
    }
  }, [item]);

  useEffect(() => {
    if (!item) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [item, onClose]);

  if (!item) return null;

  const activeVariant =
    item.variants.find((variant) => variant.id === selectedVariantId) ?? item.variants[0];
  const unitPrice = Math.max(0, item.price + (activeVariant?.priceDelta ?? 0));
  const totalPrice = unitPrice * quantity;

  const handleConfirm = () => {
    onAddToCart(item, activeVariant, quantity);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#3E272B]/45 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl bg-[#FFFBF6] rounded-[20px] border border-[#EED9DF] shadow-2xl overflow-hidden max-h-[90vh] flex flex-col md:flex-row"
        onClick={(e) => e.stopPropagation()}
      >
        {item.image && (
          <div className="md:w-[46%] shrink-0 bg-[#FCEEF1] relative">
            <ProductImage
              src={item.image}
              alt={item.imageAlt ?? item.name}
              fallbackTitle={item.name}
              className="w-full h-56 md:h-full object-cover"
            />
          </div>
        )}

        <div className={`flex-1 p-6 md:p-7 overflow-y-auto flex flex-col ${!item.image ? 'w-full' : ''}`}>
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs text-[#6E5258] mb-1.5">
                {item.categoryLabel}
                <span aria-hidden="true"> · </span>
                {item.note}
              </p>
              <h3
                id="product-modal-title"
                className="font-display text-2xl font-medium text-[#3E272B] leading-snug"
              >
                {item.name}
              </h3>
              <p className="text-sm text-[#6E5258] mt-0.5">{item.englishName}</p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="ปิดหน้าต่างรายละเอียด"
              className="w-10 h-10 -mr-2 -mt-1 rounded-full flex items-center justify-center text-[#6E5258] hover:bg-[#FCEEF1] hover:text-[#3E272B] transition-colors cursor-pointer shrink-0"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <p className="text-[15px] text-[#3E272B]/90 leading-relaxed mt-4">{item.description}</p>

          <div className="mt-5 pt-4 border-t border-[#EED9DF]">
            <p className="text-xs font-medium text-[#6E5258] mb-2">ส่วนผสมหลัก</p>
            <p className="text-sm text-[#3E272B]">
              {item.ingredients.join(' · ')}
            </p>
            <p className="text-xs text-[#6E5258] mt-2">
              ข้อมูลสำหรับผู้แพ้อาหาร: {item.allergens}
            </p>
          </div>

          <div className="mt-5 pt-4 border-t border-[#EED9DF]">
            <p className="text-sm font-medium text-[#3E272B] mb-2.5">เลือกขนาดหรือระดับความหวาน</p>
            <div className="flex flex-col gap-2">
              {item.variants.map((variant) => {
                const isSelected = variant.id === activeVariant.id;
                const variantPrice = item.price + variant.priceDelta;
                return (
                  <button
                    key={variant.id}
                    type="button"
                    onClick={() => setSelectedVariantId(variant.id)}
                    className={`w-full flex items-center justify-between px-4 py-2.5 min-h-[44px] rounded-xl text-sm border transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-[#FCEEF1] border-[#C93F67] text-[#3E272B] font-medium'
                        : 'bg-white border-[#EED9DF] text-[#6E5258] hover:border-[#E2B8C5]'
                    }`}
                  >
                    <span className="truncate pr-3">{variant.label}</span>
                    <span className="tabular-nums text-[#3E272B] shrink-0">
                      {formatBaht(variantPrice)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-[#EED9DF] flex items-center gap-3">
            <div className="inline-flex items-center rounded-full border border-[#EED9DF] bg-white h-11 px-1">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                aria-label="ลดจำนวน"
                className="w-9 h-9 rounded-full flex items-center justify-center text-[#3E272B] hover:bg-[#FCEEF1] transition-colors cursor-pointer"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="w-8 text-center text-sm font-medium tabular-nums">{quantity}</span>
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.min(20, q + 1))}
                aria-label="เพิ่มจำนวน"
                className="w-9 h-9 rounded-full flex items-center justify-center text-[#3E272B] hover:bg-[#FCEEF1] transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            <button
              type="button"
              onClick={handleConfirm}
              className="flex-1 h-11 px-5 rounded-full bg-[#C93F67] text-white text-sm font-medium hover:bg-[#AE3156] active:scale-[0.98] transition-all whitespace-nowrap cursor-pointer tabular-nums"
            >
              เพิ่มลงตะกร้า · {formatBaht(totalPrice)}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
