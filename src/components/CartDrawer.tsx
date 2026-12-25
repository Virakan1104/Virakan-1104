import { CheckCircle2, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { FormEvent, useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { formatBaht } from '../data/menu';
import { saveOrderToFirestore } from '../lib/firebase';

export interface CartEntry {
  key: string;
  name: string;
  variantLabel: string;
  unitPrice: number;
  quantity: number;
  image?: string;
}

interface CartDrawerProps {
  isOpen: boolean;
  items: CartEntry[];
  onClose: () => void;
  onUpdateQty: (key: string, delta: number) => void;
  onRemove: (key: string) => void;
  onClearCart: () => void;
  onGoLogin: () => void;
}

const FREE_DELIVERY_THRESHOLD = 600;
const DELIVERY_FEE = 55;

export function CartDrawer({
  isOpen,
  items,
  onClose,
  onUpdateQty,
  onRemove,
  onClearCart,
  onGoLogin,
}: CartDrawerProps) {
  const { user } = useAuth();
  const [step, setStep] = useState<'cart' | 'checkout' | 'confirmed'>('cart');
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'transfer' | 'cod'>('transfer');
  const [orderNumber, setOrderNumber] = useState('');
  const [confirmedTotal, setConfirmedTotal] = useState(0);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (user?.displayName && !customerName) {
      setCustomerName(user.displayName);
    }
  }, [user, customerName]);

  useEffect(() => {
    if (!isOpen) {
      const timer = setTimeout(() => {
        if (step === 'confirmed') setStep('cart');
      }, 250);
      return () => clearTimeout(timer);
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose, step]);

  if (!isOpen) return null;

  const subtotal = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const deliveryFee = items.length === 0 || subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : DELIVERY_FEE;
  const grandTotal = subtotal + deliveryFee;
  const remainingForFree = Math.max(0, FREE_DELIVERY_THRESHOLD - subtotal);
  const progressPercent = Math.min(100, (subtotal / FREE_DELIVERY_THRESHOLD) * 100);

  const handlePlaceOrder = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    const randomNum = Math.floor(1000 + Math.random() * 9000);
    const generatedOrderNumber = `LM-${randomNum}`;
    const itemCount = items.reduce((sum, entry) => sum + entry.quantity, 0);
    const itemsSummary = items
      .map((entry) => `${entry.name} (${entry.variantLabel}) x${entry.quantity}`)
      .join(', ');

    if (user && user.emailVerified) {
      try {
        await saveOrderToFirestore(user, {
          orderNumber: generatedOrderNumber,
          itemsSummary,
          itemCount,
          totalAmount: grandTotal,
          paymentMethod,
          customerName,
          phone,
          address,
        });
      } catch (err) {
        console.error('Order save failed:', err);
      }
    }

    setOrderNumber(generatedOrderNumber);
    setConfirmedTotal(grandTotal);
    setSubmitting(false);
    onClearCart();
    setStep('confirmed');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#3E272B]/40 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="ตะกร้าสินค้าและสั่งซื้อ"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md h-full bg-[#FFFBF6] border-l border-[#EED9DF] shadow-2xl flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-[#EED9DF] flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-[#C93F67]" aria-hidden="true" />
            <h2 className="font-display text-xl font-medium text-[#3E272B]">
              {step === 'cart' && 'ตะกร้าของคุณ'}
              {step === 'checkout' && 'ข้อมูลการจัดส่ง'}
              {step === 'confirmed' && 'ยืนยันคำสั่งซื้อ'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="ปิดตะกร้าสินค้า"
            className="w-10 h-10 -mr-2 rounded-full flex items-center justify-center text-[#6E5258] hover:bg-[#FCEEF1] hover:text-[#3E272B] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Cart step */}
        {step === 'cart' && (
          <>
            {items.length > 0 && (
              <div className="px-6 py-3 bg-[#FCEEF1]/70 border-b border-[#EED9DF]">
                <p className="text-xs text-[#3E272B] mb-2">
                  {remainingForFree > 0
                    ? `เพิ่มอีก ${formatBaht(remainingForFree)} รับสิทธิ์ส่งฟรีควบคุมความเย็น`
                    : 'ยอดสั่งซื้อของคุณได้รับสิทธิ์ส่งฟรีเรียบร้อยแล้ว'}
                </p>
                <div className="h-1.5 w-full rounded-full bg-white overflow-hidden">
                  <div
                    className="h-full bg-[#C93F67] rounded-full transition-all duration-300"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
              </div>
            )}

            <div className="flex-1 overflow-y-auto px-6 py-4">
              {items.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-12">
                  <div className="w-16 h-16 rounded-full bg-[#FCEEF1] flex items-center justify-center mb-4">
                    <ShoppingBag className="w-7 h-7 text-[#C93F67]" aria-hidden="true" />
                  </div>
                  <p className="font-display text-lg text-[#3E272B]">ยังไม่มีขนมในตะกร้า</p>
                  <p className="text-sm text-[#6E5258] mt-1 max-w-[240px]">
                    เลือกเค้ก ขนมอบ หรืออาหารจานโปรดจากเมนูของเราได้เลย
                  </p>
                  <button
                    type="button"
                    onClick={onClose}
                    className="mt-6 px-5 py-2.5 rounded-full bg-[#FCEEF1] text-[#3E272B] text-sm font-medium hover:bg-[#F7DDE4] transition-colors cursor-pointer"
                  >
                    กลับไปเลือกเมนู
                  </button>
                </div>
              ) : (
                <ul className="divide-y divide-[#F0DDE2]">
                  {items.map((item) => (
                    <li key={item.key} className="py-4 flex items-start gap-3.5">
                      {item.image ? (
                        <img
                          src={item.image}
                          alt={item.name}
                          referrerPolicy="no-referrer"
                          className="w-16 h-16 rounded-xl object-cover shrink-0 bg-[#FCEEF1]"
                        />
                      ) : (
                        <div className="w-16 h-16 rounded-xl bg-[#FCEEF1] flex items-center justify-center shrink-0 text-[#C93F67]">
                          <ShoppingBag className="w-5 h-5" aria-hidden="true" />
                        </div>
                      )}
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-[#3E272B] leading-snug">
                          {item.name}
                        </p>
                        <p className="text-xs text-[#6E5258] mt-0.5 line-clamp-2">
                          {item.variantLabel}
                        </p>
                        <div className="mt-2.5 flex items-center justify-between gap-2">
                          <div className="inline-flex items-center rounded-full border border-[#EED9DF] bg-white h-8">
                            <button
                              type="button"
                              onClick={() => onUpdateQty(item.key, -1)}
                              aria-label={`ลดจำนวน ${item.name}`}
                              className="w-8 h-8 flex items-center justify-center text-[#3E272B] hover:bg-[#FCEEF1] rounded-l-full cursor-pointer"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="w-7 text-center text-xs font-medium tabular-nums">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => onUpdateQty(item.key, 1)}
                              aria-label={`เพิ่มจำนวน ${item.name}`}
                              className="w-8 h-8 flex items-center justify-center text-[#3E272B] hover:bg-[#FCEEF1] rounded-r-full cursor-pointer"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          <div className="flex items-center gap-2">
                            <span className="text-sm font-medium text-[#3E272B] tabular-nums">
                              {formatBaht(item.unitPrice * item.quantity)}
                            </span>
                            <button
                              type="button"
                              onClick={() => onRemove(item.key)}
                              aria-label={`ลบ ${item.name}`}
                              className="w-8 h-8 rounded-full flex items-center justify-center text-[#8D6F75] hover:text-[#C93F67] hover:bg-[#FCEEF1] transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {items.length > 0 && (
              <div className="px-6 py-5 bg-white border-t border-[#EED9DF] space-y-3">
                <div className="space-y-1.5 text-sm">
                  <div className="flex justify-between text-[#6E5258]">
                    <span>ยอดรวมสินค้า</span>
                    <span className="tabular-nums">{formatBaht(subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-[#6E5258]">
                    <span>ค่าจัดส่งควบคุมความเย็น</span>
                    <span className="tabular-nums">
                      {deliveryFee === 0 ? 'ฟรี' : formatBaht(deliveryFee)}
                    </span>
                  </div>
                  <div className="flex justify-between text-base font-semibold text-[#3E272B] pt-2 border-t border-[#F0DDE2]">
                    <span>ยอดสุทธิ</span>
                    <span className="tabular-nums">{formatBaht(grandTotal)}</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setStep('checkout')}
                  className="w-full h-11 rounded-full bg-[#C93F67] text-white text-sm font-medium hover:bg-[#AE3156] transition-colors cursor-pointer"
                >
                  ดำเนินการสั่งซื้อ
                </button>
              </div>
            )}
          </>
        )}

        {/* Checkout step */}
        {step === 'checkout' && (
          <form onSubmit={handlePlaceOrder} className="flex-1 flex flex-col overflow-hidden">
            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
              <div>
                <label htmlFor="co-name" className="block text-sm font-medium text-[#3E272B] mb-1">
                  ชื่อ - นามสกุล
                </label>
                <input
                  id="co-name"
                  required
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="เช่น ณัฐชา ใจดี"
                  className="w-full h-11 px-4 rounded-xl bg-white border border-[#EED9DF] text-sm focus:outline-none focus:border-[#C93F67] focus:ring-2 focus:ring-[#F7DDE4]"
                />
              </div>

              <div>
                <label htmlFor="co-phone" className="block text-sm font-medium text-[#3E272B] mb-1">
                  เบอร์โทรศัพท์
                </label>
                <input
                  id="co-phone"
                  required
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="08X-XXX-XXXX"
                  className="w-full h-11 px-4 rounded-xl bg-white border border-[#EED9DF] text-sm tabular-nums focus:outline-none focus:border-[#C93F67] focus:ring-2 focus:ring-[#F7DDE4]"
                />
              </div>

              <div>
                <label htmlFor="co-address" className="block text-sm font-medium text-[#3E272B] mb-1">
                  ที่อยู่สำหรับจัดส่ง
                </label>
                <textarea
                  id="co-address"
                  required
                  rows={3}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="บ้านเลขที่ ซอย ถนน แขวง เขต จังหวัด รหัสไปรษณีย์"
                  className="w-full p-3.5 rounded-xl bg-white border border-[#EED9DF] text-sm focus:outline-none focus:border-[#C93F67] focus:ring-2 focus:ring-[#F7DDE4]"
                />
              </div>

              <div>
                <p className="text-sm font-medium text-[#3E272B] mb-2">วิธีชำระเงิน</p>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('transfer')}
                    className={`h-11 px-3 rounded-xl text-sm border transition-colors cursor-pointer ${
                      paymentMethod === 'transfer'
                        ? 'bg-[#FCEEF1] border-[#C93F67] text-[#3E272B] font-medium'
                        : 'bg-white border-[#EED9DF] text-[#6E5258]'
                    }`}
                  >
                    โอนผ่านพร้อมเพย์
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('cod')}
                    className={`h-11 px-3 rounded-xl text-sm border transition-colors cursor-pointer ${
                      paymentMethod === 'cod'
                        ? 'bg-[#FCEEF1] border-[#C93F67] text-[#3E272B] font-medium'
                        : 'bg-white border-[#EED9DF] text-[#6E5258]'
                    }`}
                  >
                    เก็บเงินปลายทาง
                  </button>
                </div>
              </div>

              {!user && (
                <div className="p-3.5 rounded-xl bg-[#FCEEF1]/75 border border-[#EED9DF] text-xs text-[#6E5258] flex items-center justify-between gap-3">
                  <span>เข้าสู่ระบบเพื่อบันทึกประวัติคำสั่งซื้อนี้ไว้ดูย้อนหลัง</span>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onGoLogin();
                    }}
                    className="font-medium text-[#C93F67] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    เข้าสู่ระบบ
                  </button>
                </div>
              )}
            </div>

            <div className="px-6 py-5 bg-white border-t border-[#EED9DF] space-y-3">
              <div className="flex justify-between text-base font-semibold text-[#3E272B]">
                <span>ยอดที่ต้องชำระ</span>
                <span className="tabular-nums">{formatBaht(grandTotal)}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setStep('cart')}
                  className="h-11 px-4 rounded-full border border-[#EED9DF] text-sm text-[#3E272B] hover:bg-[#FCEEF1] transition-colors cursor-pointer whitespace-nowrap"
                >
                  ย้อนกลับ
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 h-11 rounded-full bg-[#C93F67] text-white text-sm font-medium hover:bg-[#AE3156] disabled:opacity-60 transition-colors cursor-pointer"
                >
                  {submitting ? 'กำลังบันทึกคำสั่งซื้อ...' : 'ยืนยันคำสั่งซื้อ'}
                </button>
              </div>
            </div>
          </form>
        )}

        {/* Confirmed step */}
        {step === 'confirmed' && (
          <div className="flex-1 flex flex-col items-center justify-center text-center px-8 py-12">
            <div className="w-16 h-16 rounded-full bg-[#FCEEF1] text-[#C93F67] flex items-center justify-center mb-4">
              <CheckCircle2 className="w-9 h-9" aria-hidden="true" />
            </div>
            <p className="text-xs text-[#6E5258] tabular-nums mb-1">เลขที่คำสั่งซื้อ {orderNumber}</p>
            <h3 className="font-display text-2xl font-medium text-[#3E272B]">
              ขอบคุณที่สั่งความอร่อยกับละมุน
            </h3>
            <p className="text-sm text-[#6E5258] leading-relaxed mt-3">
              ครัวของเราได้รับรายการของ{customerName || 'คุณ'}แล้ว ยอดสุทธิ{' '}
              <span className="font-semibold text-[#3E272B] tabular-nums">
                {formatBaht(confirmedTotal)}
              </span>{' '}
              ({paymentMethod === 'transfer' ? 'โอนผ่านพร้อมเพย์' : 'เก็บเงินปลายทาง'})
              เตรียมจัดส่งภายใน 60 นาที
            </p>
            <button
              type="button"
              onClick={() => {
                setStep('cart');
                onClose();
              }}
              className="mt-7 px-6 h-11 rounded-full bg-[#C93F67] text-white text-sm font-medium hover:bg-[#AE3156] transition-colors cursor-pointer"
            >
              กลับสู่หน้าหลัก
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
