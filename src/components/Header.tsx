import { Menu, ShoppingBag, X } from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';

export type AppView = 'home' | 'login' | 'account';

interface HeaderProps {
  cartCount: number;
  activeView: AppView;
  onOpenCart: () => void;
  onNavigateHome: (sectionId?: string) => void;
  onOpenAuthView: () => void;
}

const SECTION_LINKS = [
  { id: 'home', label: 'หน้าแรก' },
  { id: 'menu', label: 'เมนูแนะนำ' },
  { id: 'story', label: 'เรื่องราว' },
  { id: 'reserve', label: 'สั่งจอง' },
];

export function Header({
  cartCount,
  activeView,
  onOpenCart,
  onNavigateHome,
  onOpenAuthView,
}: HeaderProps) {
  const { user, authReady } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const authLinkLabel = authReady && user ? 'บัญชีของฉัน' : 'เข้าสู่ระบบ';

  const handleSectionClick = (sectionId: string) => {
    setMobileMenuOpen(false);
    onNavigateHome(sectionId);
  };

  const handleAuthClick = () => {
    setMobileMenuOpen(false);
    onOpenAuthView();
  };

  return (
    <header className="sticky top-0 z-40 bg-[#FFFBF6]/95 backdrop-blur-sm border-b border-[#EED9DF]">
      <div className="max-w-[1200px] mx-auto px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single text element wordmark */}
        <button
          type="button"
          onClick={() => handleSectionClick('home')}
          className="font-display text-2xl font-semibold tracking-tight text-[#3E272B] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C93F67] rounded-md"
        >
          ละมุน
        </button>

        {/* Zone 2: 5 clean single-line text navigation links */}
        <nav
          aria-label="เมนูนำทางหลัก"
          className="hidden md:flex items-center gap-7 text-[15px] font-medium text-[#6E5258]"
        >
          {SECTION_LINKS.map((link) => (
            <button
              key={link.id}
              type="button"
              onClick={() => handleSectionClick(link.id)}
              className="hover:text-[#C93F67] transition-colors whitespace-nowrap shrink-0 border-b-2 border-transparent hover:border-[#F2B6C6] py-1 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C93F67] rounded-sm"
            >
              {link.label}
            </button>
          ))}
          <button
            type="button"
            onClick={handleAuthClick}
            className={`transition-colors whitespace-nowrap shrink-0 border-b-2 py-1 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C93F67] rounded-sm ${
              activeView === 'login' || activeView === 'account'
                ? 'text-[#C93F67] border-[#C93F67]'
                : 'border-transparent hover:text-[#C93F67] hover:border-[#F2B6C6]'
            }`}
          >
            {authLinkLabel}
          </button>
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
          {SECTION_LINKS.map((link) => (
            <button
              key={link.id}
              type="button"
              onClick={() => handleSectionClick(link.id)}
              className="text-left py-3 text-base font-medium text-[#3E272B] hover:text-[#C93F67] border-b border-[#F5E7EA] whitespace-nowrap cursor-pointer"
            >
              {link.label}
            </button>
          ))}
          <button
            type="button"
            onClick={handleAuthClick}
            className="text-left py-3 text-base font-medium text-[#C93F67] whitespace-nowrap cursor-pointer"
          >
            {authLinkLabel}
          </button>
        </nav>
      )}
    </header>
  );
}
