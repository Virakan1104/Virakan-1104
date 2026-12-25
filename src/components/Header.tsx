import { Menu, ShoppingBag, X } from 'lucide-react';
import { useState } from 'react';

interface HeaderProps {
  cartCount: number;
  onOpenCart: () => void;
}

const NAV_LINKS = [
  { href: '#home', label: 'หน้าแรก' },
  { href: '#menu', label: 'เมนูแนะนำ' },
  { href: '#story', label: 'เรื่องราว' },
  { href: '#reserve', label: 'สั่งจอง' },
];

export function Header({ cartCount, onOpenCart }: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-[#FFFBF6]/95 backdrop-blur-sm border-b border-[#EED9DF]">
      <div className="max-w-[1200px] mx-auto px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single text element wordmark */}
        <a
          href="#home"
          className="font-display text-2xl font-semibold tracking-tight text-[#3E272B] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C93F67] rounded-md"
        >
          ละมุน
        </a>

        {/* Zone 2: 4 clean single-line text navigation links */}
        <nav
          aria-label="เมนูนำทางหลัก"
          className="hidden md:flex items-center gap-8 text-[15px] font-medium text-[#6E5258]"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="hover:text-[#C93F67] transition-colors whitespace-nowrap shrink-0 border-b-2 border-transparent hover:border-[#F2B6C6] py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C93F67] rounded-sm"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenCart}
            className="inline-flex items-center gap-2 px-4 py-2 min-h-[40px] rounded-full bg-[#C93F67] text-white text-sm font-medium hover:bg-[#AE3156] active:scale-[0.98] transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#C93F67]"
          >
            <ShoppingBag className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span className="tabular-nums">ตะกร้า ({cartCount})</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'ปิดเมนูนำทาง' : 'เปิดเมนูนำทาง'}
            aria-expanded={mobileMenuOpen}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-full text-[#3E272B] hover:bg-[#FCEEF1] transition-colors cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <nav
          aria-label="เมนูนำทางมือถือ"
          className="md:hidden bg-[#FFFBF6] border-t border-[#EED9DF] px-6 py-4 flex flex-col gap-1"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={() => setMobileMenuOpen(false)}
              className="py-3 text-base font-medium text-[#3E272B] hover:text-[#C93F67] border-b border-[#F5E7EA] last:border-b-0 whitespace-nowrap"
            >
              {link.label}
            </a>
          ))}
        </nav>
      )}
    </header>
  );
}
