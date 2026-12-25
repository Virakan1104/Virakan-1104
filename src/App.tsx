import { ArrowRight, Check, Gift, Plus, Search, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { AccountPage } from './components/AccountPage';
import { CartDrawer, CartEntry } from './components/CartDrawer';
import { GiftBoxModal } from './components/GiftBoxModal';
import { AppView, Header } from './components/Header';
import { LoginPage } from './components/LoginPage';
import { ProductImage } from './components/ProductImage';
import { ProductModal } from './components/ProductModal';
import { ReservationSection } from './components/ReservationSection';
import { useAuth } from './contexts/AuthContext';
import {
  CATEGORY_TABS,
  HERO_IMAGE,
  KITCHEN_PILLARS,
  MENU_ITEMS,
  MenuCategory,
  MenuItem,
  MenuVariant,
  formatBaht,
} from './data/menu';

const HERO_FACTS = [
  { label: 'อบสดใหม่ทุกเช้า', value: '07:00 น.' },
  { label: 'ครีมสดฮอกไกโดแท้', value: '100%' },
  { label: 'ส่งด่วนควบคุมความเย็น', value: 'ภายใน 60 นาที' },
  { label: 'เปิดบริการทุกวัน', value: '09:00 – 20:00 น.' },
];

export default function App() {
  const { user, authReady } = useAuth();
  const [activeView, setActiveView] = useState<AppView>('home');
  const [selectedCategory, setSelectedCategory] = useState<MenuCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeProduct, setActiveProduct] = useState<MenuItem | null>(null);
  const [isGiftBoxOpen, setIsGiftBoxOpen] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [cart, setCart] = useState<CartEntry[]>([]);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const navigateHome = (sectionId?: string) => {
    setActiveView('home');
    if (sectionId) {
      window.requestAnimationFrame(() => {
        const el = document.getElementById(sectionId);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth' });
        } else {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const openAuthView = () => {
    setActiveView(authReady && user ? 'account' : 'login');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  useEffect(() => {
    if (!toastMessage) return;
    const timer = setTimeout(() => setToastMessage(null), 2600);
    return () => clearTimeout(timer);
  }, [toastMessage]);

  const cartCount = cart.reduce((sum, entry) => sum + entry.quantity, 0);

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const matchesFilter = (item: MenuItem) => {
    const categoryOk = selectedCategory === 'all' || item.category === selectedCategory;
    if (!categoryOk) return false;
    if (!normalizedQuery) return true;
    return (
      item.name.toLowerCase().includes(normalizedQuery) ||
      item.englishName.toLowerCase().includes(normalizedQuery) ||
      item.description.toLowerCase().includes(normalizedQuery) ||
      item.categoryLabel.toLowerCase().includes(normalizedQuery)
    );
  };

  const featuredItems = useMemo(
    () => MENU_ITEMS.filter((item) => item.featured && matchesFilter(item)),
    [selectedCategory, normalizedQuery]
  );

  const ledgerItems = useMemo(
    () => MENU_ITEMS.filter((item) => !item.featured && matchesFilter(item)),
    [selectedCategory, normalizedQuery]
  );

  const showGiftBoxCard =
    (selectedCategory === 'all' || selectedCategory === 'pastry') &&
    (!normalizedQuery ||
      'กล่องของขวัญ'.includes(normalizedQuery) ||
      'จัดเซ็ต'.includes(normalizedQuery));

  const addItemToCart = (item: MenuItem, variant: MenuVariant, quantity = 1) => {
    const key = `${item.id}::${variant.id}`;
    const unitPrice = Math.max(0, item.price + variant.priceDelta);

    setCart((prev) => {
      const existing = prev.find((entry) => entry.key === key);
      if (existing) {
        return prev.map((entry) =>
          entry.key === key ? { ...entry, quantity: entry.quantity + quantity } : entry
        );
      }
      return [
        ...prev,
        {
          key,
          name: item.name,
          variantLabel: variant.label,
          unitPrice,
          quantity,
          image: item.image,
        },
      ];
    });
    setToastMessage(`เพิ่ม ${item.name} ลงตะกร้าแล้ว`);
  };

  const handleAddGiftBox = (selectedNames: string[], message: string) => {
    const labelBase = selectedNames.join(', ');
    const variantLabel = message ? `${labelBase} · การ์ด: "${message}"` : labelBase;
    const key = `giftbox::${selectedNames.join('|')}::${message}`;

    setCart((prev) => [
      ...prev,
      {
        key,
        name: 'กล่องของขวัญละมุน (4 ชิ้น)',
        variantLabel,
        unitPrice: 360,
        quantity: 1,
      },
    ]);
    setToastMessage('เพิ่มกล่องของขวัญละมุนลงตะกร้าแล้ว');
  };

  const handleUpdateQty = (key: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((entry) =>
          entry.key === key ? { ...entry, quantity: entry.quantity + delta } : entry
        )
        .filter((entry) => entry.quantity > 0)
    );
  };

  const handleRemoveEntry = (key: string) => {
    setCart((prev) => prev.filter((entry) => entry.key !== key));
  };

  const handleResetFilters = () => {
    setSelectedCategory('all');
    setSearchQuery('');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FFFBF6] text-[#3E272B]">
      <Header
        cartCount={cartCount}
        activeView={activeView}
        onOpenCart={() => setIsCartOpen(true)}
        onNavigateHome={navigateHome}
        onOpenAuthView={openAuthView}
      />

      <main className="flex-1">
        {activeView === 'login' ? (
          <LoginPage
            onBack={() => navigateHome('home')}
            onSuccess={() => {
              setActiveView('account');
              setToastMessage('เข้าสู่ระบบสำเร็จแล้ว ยินดีต้อนรับค่ะ');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        ) : activeView === 'account' ? (
          <AccountPage
            onBack={() => navigateHome('home')}
            onGoMenu={() => navigateHome('menu')}
            onGoReserve={() => navigateHome('reserve')}
            onSignedOut={() => {
              setActiveView('home');
              setToastMessage('ออกจากระบบเรียบร้อยแล้ว');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        ) : (
        <>
        {/* 1. Hero Section */}
        <section id="home" className="pt-10 pb-12 md:pt-14 md:pb-16">
          <div className="max-w-[1200px] mx-auto px-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
              {/* Hero Left Copy */}
              <div className="lg:col-span-5 flex flex-col justify-center">
                <p className="text-sm text-[#6E5258] mb-3">
                  คาเฟ่ขนมหวานและอาหารโฮมเมด · ย่านอารีย์
                </p>
                <h1 className="font-display text-[clamp(2.25rem,4.1vw,3.5rem)] font-semibold text-[#3E272B] leading-[1.18] tracking-tight">
                  ความหวานละมุน เสิร์ฟสดใหม่จากเตาทุกวัน
                </h1>
                <p className="text-base text-[#6E5258] leading-relaxed mt-5 max-w-[46ch]">
                  เติมความสดใสให้ทุกมื้อด้วยเค้กครีมสดเนื้อนุ่ม มาการองสีพาสเทล
                  ครัวซองต์อบร้อน และจานพาสต้าโฮมเมดที่รังสรรค์จากวัตถุดิบธรรมชาติ
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-4">
                  <a
                    href="#menu"
                    className="inline-flex items-center gap-2 h-12 px-7 rounded-full bg-[#C93F67] text-white text-[15px] font-medium hover:bg-[#AE3156] active:scale-[0.98] transition-all whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#C93F67]"
                  >
                    <span>ดูเมนูทั้งหมด</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </a>
                  <a
                    href="#story"
                    className="inline-flex items-center h-12 px-4 text-[15px] font-medium text-[#3E272B] hover:text-[#C93F67] transition-colors whitespace-nowrap shrink-0 border-b border-[#EED9DF] hover:border-[#C93F67]"
                  >
                    เรื่องราวของเรา
                  </a>
                </div>
              </div>

              {/* Hero Right Visual */}
              <div className="lg:col-span-7">
                <div className="h-full min-h-[300px] sm:min-h-[400px] rounded-[24px] overflow-hidden border border-[#EED9DF] bg-[#FCEEF1]">
                  <ProductImage
                    src={HERO_IMAGE.src}
                    alt={HERO_IMAGE.alt}
                    fallbackTitle="ละมุน — ขนมหวานและอาหารจานอร่อย"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
            </div>

            {/* Full-width quiet 4-column facts strip */}
            <div className="mt-12 pt-8 border-t border-[#EED9DF] grid grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8">
              {HERO_FACTS.map((fact) => (
                <div key={fact.label}>
                  <p className="font-display text-lg font-medium text-[#3E272B] tabular-nums">
                    {fact.value}
                  </p>
                  <p className="text-sm text-[#6E5258] mt-0.5">{fact.label}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 2. Featured Menu Collection */}
        <section id="menu" className="py-16 md:py-24 bg-[#FCEEF1]/45 border-t border-[#EED9DF]">
          <div className="max-w-[1200px] mx-auto px-6">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
              <div>
                <p className="text-sm text-[#6E5258] mb-2">เมนูประจำวันจากครัวละมุน</p>
                <h2 className="font-display text-3xl md:text-4xl font-medium text-[#3E272B]">
                  เมนูแนะนำและอาหารจานอร่อย
                </h2>
              </div>

              {/* Compact search */}
              <div className="relative w-full md:w-72 shrink-0">
                <Search
                  className="w-4 h-4 text-[#8D6F75] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="ค้นหาเค้ก พาสต้า หรือเครื่องดื่ม..."
                  aria-label="ค้นหาเมนู"
                  className="w-full h-11 pl-10 pr-9 rounded-full bg-white border border-[#EED9DF] text-sm text-[#3E272B] placeholder:text-[#9A7F85] focus:outline-none focus:border-[#C93F67] focus:ring-2 focus:ring-[#F7DDE4]"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="ล้างคำค้นหา"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full flex items-center justify-center text-[#8D6F75] hover:bg-[#FCEEF1] cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            {/* Category Filter Segmented Control */}
            <div
              className="flex items-center gap-2 overflow-x-auto pb-2 mb-10"
              role="tablist"
              aria-label="กรองหมวดหมู่เมนู"
            >
              {CATEGORY_TABS.map((tab) => {
                const isActive = selectedCategory === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setSelectedCategory(tab.id)}
                    className={`px-4 py-2 min-h-[40px] rounded-full text-sm font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isActive
                        ? 'bg-[#C93F67] border-[#C93F67] text-white'
                        : 'bg-white border-[#EED9DF] text-[#6E5258] hover:text-[#3E272B] hover:border-[#E2B8C5]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {/* Empty filter state */}
            {featuredItems.length === 0 && ledgerItems.length === 0 && !showGiftBoxCard ? (
              <div className="py-16 text-center bg-white rounded-[24px] border border-[#EED9DF]">
                <p className="font-display text-xl text-[#3E272B]">ไม่พบเมนูที่ตรงกับคำค้นหา</p>
                <p className="text-sm text-[#6E5258] mt-1.5">
                  ลองเปลี่ยนคำค้นหาหรือกลับมาดูเมนูทั้งหมดของเรา
                </p>
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="mt-5 px-5 h-10 rounded-full bg-[#FCEEF1] text-[#3E272B] text-sm font-medium hover:bg-[#F7DDE4] transition-colors cursor-pointer"
                >
                  แสดงเมนูทั้งหมด
                </button>
              </div>
            ) : (
              <>
                {/* 3-Column Photo Grid */}
                {(featuredItems.length > 0 || showGiftBoxCard) && (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
                    {featuredItems.map((item) => (
                      <article
                        key={item.id}
                        className="group bg-white rounded-[20px] border border-[#EED9DF] overflow-hidden flex flex-col transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-[0_12px_28px_-14px_rgba(201,63,103,0.28)]"
                      >
                        <button
                          type="button"
                          onClick={() => setActiveProduct(item)}
                          className="block w-full aspect-[4/3] overflow-hidden bg-[#FCEEF1] text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#C93F67]"
                          aria-label={`ดูรายละเอียด ${item.name}`}
                        >
                          <ProductImage
                            src={item.image ?? ''}
                            alt={item.imageAlt ?? item.name}
                            fallbackTitle={item.name}
                            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                          />
                        </button>

                        <div className="p-5 flex-1 flex flex-col">
                          <p className="text-xs text-[#6E5258]">
                            {item.categoryLabel}
                            <span aria-hidden="true"> · </span>
                            {item.note}
                          </p>
                          <button
                            type="button"
                            onClick={() => setActiveProduct(item)}
                            className="mt-1.5 text-left cursor-pointer"
                          >
                            <h3 className="font-display text-lg font-medium text-[#3E272B] group-hover:text-[#C93F67] transition-colors leading-snug">
                              {item.name}
                            </h3>
                          </button>
                          <p className="text-sm text-[#6E5258] mt-1.5 line-clamp-2 flex-1">
                            {item.description}
                          </p>

                          <div className="mt-5 pt-4 border-t border-[#F4E5E9] flex items-center justify-between gap-3">
                            <span className="font-display text-lg font-semibold text-[#3E272B] tabular-nums">
                              {formatBaht(item.price)}
                            </span>
                            <button
                              type="button"
                              onClick={() => addItemToCart(item, item.variants[0], 1)}
                              className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] rounded-full bg-[#FCEEF1] text-[#3E272B] text-sm font-medium hover:bg-[#C93F67] hover:text-white transition-colors whitespace-nowrap cursor-pointer"
                            >
                              <Plus className="w-4 h-4" aria-hidden="true" />
                              <span>ใส่ตะกร้า</span>
                            </button>
                          </div>
                        </div>
                      </article>
                    ))}

                    {/* 6th Card: Custom Gift Box Builder (typographic + tasteful inline SVG) */}
                    {showGiftBoxCard && (
                      <article className="bg-gradient-to-br from-[#FCEEF1] via-[#FFF6F2] to-[#F9F2E8] rounded-[20px] border border-[#EBCAD5] overflow-hidden flex flex-col">
                        <div className="aspect-[4/3] flex items-center justify-center p-8 border-b border-[#F0D9E0]">
                          <svg
                            viewBox="0 0 220 150"
                            className="w-48 h-auto"
                            role="img"
                            aria-label="ภาพประกอบกล่องของขวัญขนมหวานสีชมพูและครีม"
                          >
                            {/* Ribbon bow */}
                            <path
                              d="M110 42 C92 18, 66 26, 80 44 C88 54, 104 46, 110 42 Z"
                              fill="#D94B72"
                            />
                            <path
                              d="M110 42 C128 18, 154 26, 140 44 C132 54, 116 46, 110 42 Z"
                              fill="#C93F67"
                            />
                            <circle cx="110" cy="43" r="6" fill="#AE3156" />
                            {/* Box lid */}
                            <rect
                              x="42"
                              y="44"
                              width="136"
                              height="24"
                              rx="6"
                              fill="#FFFBF6"
                              stroke="#E2BCC8"
                              strokeWidth="2"
                            />
                            {/* Box body */}
                            <rect
                              x="50"
                              y="68"
                              width="120"
                              height="62"
                              rx="8"
                              fill="#FFFFFF"
                              stroke="#E2BCC8"
                              strokeWidth="2"
                            />
                            {/* Pastel macaron dots inside window */}
                            <circle cx="82" cy="99" r="11" fill="#F3B4C5" />
                            <circle cx="110" cy="99" r="11" fill="#F8D487" />
                            <circle cx="138" cy="99" r="11" fill="#C8DFB6" />
                            {/* Vertical silk ribbon */}
                            <rect x="104" y="44" width="12" height="86" fill="#D94B72" opacity="0.22" />
                            {/* Subtle botanical leaf dots */}
                            <circle cx="30" cy="64" r="4" fill="#F7C7D6" />
                            <circle cx="192" cy="88" r="5" fill="#F8D487" opacity="0.7" />
                            <circle cx="182" cy="40" r="3" fill="#C8DFB6" />
                          </svg>
                        </div>

                        <div className="p-5 flex-1 flex flex-col">
                          <p className="text-xs text-[#6E5258]">ชุดของขวัญ · ผูกโบผ้าซาติน</p>
                          <h3 className="font-display text-lg font-medium text-[#3E272B] mt-1.5 leading-snug">
                            จัดกล่องขนมละมุนด้วยตัวเอง
                          </h3>
                          <p className="text-sm text-[#6E5258] mt-1.5 flex-1">
                            เลือกขนมโฮมเมด 4 ชิ้นที่ชอบ พร้อมเขียนการ์ดอวยพรส่งมอบให้คนพิเศษ
                          </p>
                          <div className="mt-5 pt-4 border-t border-[#EBCAD5] flex items-center justify-between gap-3">
                            <span className="font-display text-lg font-semibold text-[#3E272B] tabular-nums">
                              ฿360
                            </span>
                            <button
                              type="button"
                              onClick={() => setIsGiftBoxOpen(true)}
                              className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] rounded-full bg-[#C93F67] text-white text-sm font-medium hover:bg-[#AE3156] transition-colors whitespace-nowrap cursor-pointer"
                            >
                              <Gift className="w-4 h-4" aria-hidden="true" />
                              <span>เริ่มจัดกล่อง</span>
                            </button>
                          </div>
                        </div>
                      </article>
                    )}
                  </div>
                )}

                {/* Secondary Menu Ledger (Hairline-divided typographic list) */}
                {ledgerItems.length > 0 && (
                  <div className="mt-16 pt-12 border-t border-[#E6CDD5]">
                    <div className="mb-7">
                      <h3 className="font-display text-2xl font-medium text-[#3E272B]">
                        เมนูเพิ่มเติมจากครัวและบาร์
                      </h3>
                      <p className="text-sm text-[#6E5258] mt-1">
                        คลิกชื่อเมนูเพื่อเลือกขนาดหรือระดับความหวาน
                      </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 divide-y divide-[#EED9DF] md:divide-y-0">
                      {ledgerItems.map((item) => (
                        <div
                          key={item.id}
                          className="py-5 md:border-b md:border-[#EED9DF] flex items-start justify-between gap-4"
                        >
                          <div className="min-w-0">
                            <p className="text-xs text-[#6E5258]">
                              {item.categoryLabel}
                              <span aria-hidden="true"> · </span>
                              {item.note}
                            </p>
                            <button
                              type="button"
                              onClick={() => setActiveProduct(item)}
                              className="text-left mt-1 font-display text-base font-medium text-[#3E272B] hover:text-[#C93F67] transition-colors cursor-pointer"
                            >
                              {item.name}
                            </button>
                            <p className="text-sm text-[#6E5258] mt-1 line-clamp-2">
                              {item.description}
                            </p>
                          </div>

                          <div className="flex flex-col items-end gap-2 shrink-0">
                            <span className="font-display text-base font-semibold text-[#3E272B] tabular-nums">
                              {formatBaht(item.price)}
                            </span>
                            <button
                              type="button"
                              onClick={() => addItemToCart(item, item.variants[0], 1)}
                              className="inline-flex items-center gap-1 px-3 py-1.5 min-h-[36px] rounded-full bg-white border border-[#EED9DF] text-xs font-medium text-[#3E272B] hover:bg-[#FCEEF1] hover:border-[#DFB4C2] transition-colors whitespace-nowrap cursor-pointer"
                            >
                              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>เพิ่ม</span>
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </section>

        {/* 3. Story & Craftsmanship Section */}
        <section id="story" className="py-20 md:py-24 bg-[#FFFBF6] border-t border-[#EED9DF]">
          <div className="max-w-[1200px] mx-auto px-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
              <div className="lg:col-span-5">
                <p className="text-sm text-[#6E5258] mb-2">เรื่องราวของร้านละมุน</p>
                <h2 className="font-display text-3xl md:text-4xl font-medium text-[#3E272B] leading-tight">
                  ความใส่ใจเล็กๆ ที่ทำให้ทุกคำมีความหมาย
                </h2>
                <p className="text-[15px] text-[#6E5258] leading-relaxed mt-5">
                  ละมุนเริ่มต้นจากความตั้งใจอยากเปิดครัวขนมหวานและอาหารจานง่ายๆ
                  ที่มีสีสันสดใสอบอุ่น เหมือนแสงแดดยามเช้าในบ้านสีครีม
                  ทุกเมนูจึงถูกปรับรสชาติให้กลมกล่อม สบายท้อง และแชร์ความสุขได้ทั้งโต๊ะ
                </p>
              </div>

              <div className="lg:col-span-7 divide-y divide-[#EED9DF] border-t border-b border-[#EED9DF]">
                {KITCHEN_PILLARS.map((pillar) => (
                  <div
                    key={pillar.index}
                    className="py-6 grid grid-cols-1 sm:grid-cols-12 gap-3 sm:gap-6 items-baseline"
                  >
                    <span className="sm:col-span-2 font-serif text-xl font-medium text-[#C93F67] tabular-nums">
                      {pillar.index}
                    </span>
                    <div className="sm:col-span-10">
                      <h3 className="font-display text-xl font-medium text-[#3E272B]">
                        {pillar.title}
                      </h3>
                      <p className="text-[15px] text-[#6E5258] leading-relaxed mt-1.5">
                        {pillar.body}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 4. Table & Cake Reservation Section */}
        <ReservationSection />
        </>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-[#FFFBF6] border-t border-[#EED9DF] py-12">
        <div className="max-w-[1200px] mx-auto px-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <p className="font-display text-2xl font-semibold text-[#3E272B]">ละมุน</p>
            <p className="text-sm text-[#6E5258] mt-1">
              ซอยอารีย์ 4 (ฝั่งเหนือ) กรุงเทพมหานคร · เปิดทุกวัน 09:00 – 20:00 น.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-sm text-[#6E5258]">
            <button
              type="button"
              onClick={() => navigateHome('home')}
              className="hover:text-[#C93F67] transition-colors whitespace-nowrap cursor-pointer"
            >
              หน้าแรก
            </button>
            <button
              type="button"
              onClick={() => navigateHome('menu')}
              className="hover:text-[#C93F67] transition-colors whitespace-nowrap cursor-pointer"
            >
              เมนูแนะนำ
            </button>
            <button
              type="button"
              onClick={() => navigateHome('story')}
              className="hover:text-[#C93F67] transition-colors whitespace-nowrap cursor-pointer"
            >
              เรื่องราว
            </button>
            <button
              type="button"
              onClick={() => navigateHome('reserve')}
              className="hover:text-[#C93F67] transition-colors whitespace-nowrap cursor-pointer"
            >
              สั่งจอง
            </button>
            <button
              type="button"
              onClick={openAuthView}
              className="hover:text-[#C93F67] transition-colors whitespace-nowrap cursor-pointer"
            >
              {authReady && user ? 'บัญชีของฉัน' : 'เข้าสู่ระบบ'}
            </button>
          </div>
        </div>

        <div className="max-w-[1200px] mx-auto px-6 mt-8 pt-6 border-t border-[#F0DDE2] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-[#6E5258]">
          <span>© 2026 ละมุน (Lamoon) สงวนลิขสิทธิ์</span>
          <span className="tabular-nums">ติดต่อสั่งจองเค้ก: 02-619-4428</span>
        </div>
      </footer>

      {/* Modals & Drawer */}
      <ProductModal
        item={activeProduct}
        onClose={() => setActiveProduct(null)}
        onAddToCart={addItemToCart}
      />

      <GiftBoxModal
        isOpen={isGiftBoxOpen}
        onClose={() => setIsGiftBoxOpen(false)}
        onAddGiftBox={handleAddGiftBox}
      />

      <CartDrawer
        isOpen={isCartOpen}
        items={cart}
        onClose={() => setIsCartOpen(false)}
        onUpdateQty={handleUpdateQty}
        onRemove={handleRemoveEntry}
        onClearCart={() => setCart([])}
        onGoLogin={openAuthView}
      />

      {/* Quiet toast notification */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-5 py-3 rounded-full bg-[#3E272B] text-[#FFFBF6] text-sm font-medium shadow-xl flex items-center gap-2 whitespace-nowrap max-w-[92vw]"
        >
          <Check className="w-4 h-4 text-[#F3B4C5] shrink-0" aria-hidden="true" />
          <span className="truncate">{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
