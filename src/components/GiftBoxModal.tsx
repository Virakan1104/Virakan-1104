import { Check, Gift, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { GIFT_BOX_OPTIONS, GiftBoxOption, formatBaht } from '../data/menu';

interface GiftBoxModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddGiftBox: (selectedNames: string[], message: string) => void;
}

const BOX_PRICE = 360;
const BOX_CAPACITY = 4;

export function GiftBoxModal({ isOpen, onClose, onAddGiftBox }: GiftBoxModalProps) {
  const [selectedIds, setSelectedIds] = useState<string[]>([
    'gb-strawberry',
    'gb-mango',
    'gb-pistachio',
    'gb-rose',
  ]);
  const [cardMessage, setCardMessage] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const toggleItem = (option: GiftBoxOption) => {
    setSelectedIds((prev) => {
      if (prev.includes(option.id)) {
        return prev.filter((id) => id !== option.id);
      }
      if (prev.length >= BOX_CAPACITY) {
        return [...prev.slice(1), option.id];
      }
      return [...prev, option.id];
    });
  };

  const selectedItems = selectedIds
    .map((id) => GIFT_BOX_OPTIONS.find((item) => item.id === id))
    .filter((item): item is GiftBoxOption => Boolean(item));

  const isComplete = selectedItems.length === BOX_CAPACITY;

  const handleAdd = () => {
    if (!isComplete) return;
    onAddGiftBox(
      selectedItems.map((item) => item.name),
      cardMessage.trim()
    );
    setCardMessage('');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#3E272B]/45 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="giftbox-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl bg-[#FFFBF6] rounded-[20px] border border-[#EED9DF] shadow-2xl overflow-hidden max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-5 bg-[#FCEEF1] border-b border-[#EED9DF] flex items-start justify-between gap-4">
          <div>
            <p className="text-xs text-[#6E5258] mb-1">กล่องของขวัญผูกโบ · เลือกได้ 4 ชิ้น</p>
            <h3
              id="giftbox-modal-title"
              className="font-display text-2xl font-medium text-[#3E272B]"
            >
              จัดเซ็ตขนมละมุนด้วยตัวเอง
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="ปิดหน้าต่างจัดกล่องของขวัญ"
            className="w-10 h-10 -mr-2 -mt-1 rounded-full flex items-center justify-center text-[#6E5258] hover:bg-white/70 transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-6">
          {/* Live 4-slot cream box preview */}
          <div>
            <div className="flex items-center justify-between text-xs text-[#6E5258] mb-2.5">
              <span>รายการในกล่องของคุณ</span>
              <span className="tabular-nums font-medium text-[#3E272B]">
                {selectedItems.length} / {BOX_CAPACITY} ชิ้น
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 p-3 rounded-2xl bg-[#F9F2E8] border border-[#EED9DF]">
              {Array.from({ length: BOX_CAPACITY }).map((_, idx) => {
                const slot = selectedItems[idx];
                return (
                  <div
                    key={idx}
                    className={`rounded-xl p-3 min-h-[76px] flex flex-col items-center justify-center text-center border transition-colors ${
                      slot
                        ? 'bg-white border-[#EED9DF]'
                        : 'bg-[#FFFBF6]/60 border-dashed border-[#DFC1CA]'
                    }`}
                  >
                    {slot ? (
                      <>
                        <span
                          className="w-7 h-7 rounded-full mb-1.5 border border-black/5"
                          style={{ backgroundColor: slot.swatchHex }}
                          aria-hidden="true"
                        />
                        <span className="text-[11px] leading-tight text-[#3E272B] font-medium line-clamp-2">
                          {slot.name}
                        </span>
                      </>
                    ) : (
                      <span className="text-xs text-[#8D6F75]">เลือกเพิ่ม</span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Options */}
          <div>
            <p className="text-sm font-medium text-[#3E272B] mb-2.5">แตะเลือกขนมที่ชอบ</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {GIFT_BOX_OPTIONS.map((option) => {
                const checked = selectedIds.includes(option.id);
                return (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => toggleItem(option)}
                    className={`flex items-center gap-3 p-3 rounded-xl border text-left transition-colors cursor-pointer ${
                      checked
                        ? 'bg-[#FCEEF1] border-[#C93F67]'
                        : 'bg-white border-[#EED9DF] hover:border-[#DFB4C2]'
                    }`}
                  >
                    <span
                      className="w-8 h-8 rounded-full shrink-0 border border-black/5 flex items-center justify-center"
                      style={{ backgroundColor: option.swatchHex }}
                      aria-hidden="true"
                    >
                      {checked && <Check className="w-4 h-4 text-[#3E272B]" />}
                    </span>
                    <span className="min-w-0">
                      <span className="block text-sm font-medium text-[#3E272B] truncate">
                        {option.name}
                      </span>
                      <span className="block text-xs text-[#6E5258] truncate">
                        {option.flavorNote}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Optional gift note */}
          <div>
            <label
              htmlFor="gift-card-message"
              className="block text-sm font-medium text-[#3E272B] mb-1.5"
            >
              ข้อความในการ์ดอวยพร (ไม่บังคับ)
            </label>
            <input
              id="gift-card-message"
              type="text"
              value={cardMessage}
              onChange={(e) => setCardMessage(e.target.value)}
              maxLength={80}
              placeholder="เช่น สุขสันต์วันเกิด ขอให้มีแต่วันดีๆ นะ"
              className="w-full h-11 px-4 rounded-xl bg-white border border-[#EED9DF] text-sm text-[#3E272B] placeholder:text-[#9A7F85] focus:outline-none focus:border-[#C93F67] focus:ring-2 focus:ring-[#F7DDE4]"
            />
          </div>
        </div>

        <div className="px-6 py-4 bg-white border-t border-[#EED9DF] flex items-center justify-between gap-4">
          <div>
            <p className="text-xs text-[#6E5258]">ราคารวมกล่องและโบผ้าซาติน</p>
            <p className="font-display text-xl font-semibold text-[#3E272B] tabular-nums">
              {formatBaht(BOX_PRICE)}
            </p>
          </div>
          <button
            type="button"
            disabled={!isComplete}
            onClick={handleAdd}
            className="inline-flex items-center gap-2 h-11 px-6 rounded-full bg-[#C93F67] text-white text-sm font-medium hover:bg-[#AE3156] disabled:opacity-45 disabled:cursor-not-allowed transition-colors cursor-pointer whitespace-nowrap"
          >
            <Gift className="w-4 h-4" aria-hidden="true" />
            <span>เพิ่มกล่องลงตะกร้า</span>
          </button>
        </div>
      </div>
    </div>
  );
}
