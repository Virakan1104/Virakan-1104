export type MenuCategory = 'all' | 'cake' | 'pastry' | 'savory' | 'drink';

export interface MenuVariant {
  id: string;
  label: string;
  priceDelta: number;
}

export interface MenuItem {
  id: string;
  name: string;
  englishName: string;
  category: Exclude<MenuCategory, 'all'>;
  categoryLabel: string;
  price: number;
  note: string;
  description: string;
  ingredients: string[];
  allergens: string;
  featured: boolean;
  image?: string;
  imageAlt?: string;
  variants: MenuVariant[];
  accentTone?: 'pink' | 'cream' | 'mango' | 'matcha';
}

export interface GiftBoxOption {
  id: string;
  name: string;
  flavorNote: string;
  swatchHex: string;
}

export const HERO_IMAGE = {
  src: '/src/assets/images/hero_lamoon_table_1798177968324.jpg',
  alt: 'โต๊ะขนมหวานและอาหารเช้าร้านละมุน มีเค้กสตรอว์เบอร์รี มาการองสีพาสเทล ครัวซองต์ และนมสดสตรอว์เบอร์รีบนผ้าปูสีครีม',
};

export const CATEGORY_TABS: { id: MenuCategory; label: string }[] = [
  { id: 'all', label: 'ทั้งหมด' },
  { id: 'cake', label: 'เค้กและทาร์ต' },
  { id: 'pastry', label: 'ขนมอบและมาการอง' },
  { id: 'savory', label: 'อาหารจานอร่อย' },
  { id: 'drink', label: 'เครื่องดื่ม' },
];

export const MENU_ITEMS: MenuItem[] = [
  {
    id: 'strawberry-shortcake',
    name: 'สตรอว์เบอร์รีชอร์ตเค้กครีมสด',
    englishName: 'Japanese Strawberry Shortcake',
    category: 'cake',
    categoryLabel: 'เค้กและทาร์ต',
    price: 165,
    note: 'เมนูขายดี',
    description: 'สปอนจ์เค้กนุ่มฟูสลับชั้นครีมสดวานิลลาแท้และสตรอว์เบอร์รีสดรสหวานอมเปรี้ยว',
    ingredients: ['แป้งเค้กญี่ปุ่น', 'วิปครีมฮอกไกโด', 'สตรอว์เบอร์รีสดคัดลูกโต', 'วานิลลาฝักแท้'],
    allergens: 'แป้งสาลี, ไข่ไก่, นม',
    featured: true,
    image: '/src/assets/images/cake_strawberry_shortcake_1798177967935.jpg',
    imageAlt: 'เค้กสตรอว์เบอร์รีชอร์ตเค้กชิ้นสูงบนจานเซรามิกสีชมพูอ่อน',
    accentTone: 'pink',
    variants: [
      { id: 'slice', label: 'ชิ้นเดี่ยว', priceDelta: 0 },
      { id: 'half', label: 'ครึ่งปอนด์', priceDelta: 295 },
      { id: 'full', label: '1 ปอนด์ (กล่องของขวัญ)', priceDelta: 625 },
    ],
  },
  {
    id: 'pastel-macaron-box',
    name: 'กล่องมาการองสีพาสเทล 12 ชิ้น',
    englishName: 'Artisan Macaron Box',
    category: 'pastry',
    categoryLabel: 'ขนมอบและมาการอง',
    price: 420,
    note: 'เหมาะเป็นของฝาก',
    description: 'รวม 6 รสยอดนิยม กุหลาบ พิสตาชิโอ เลมอน ราสป์เบอร์รี ลาเวนเดอร์ และวานิลลา',
    ingredients: ['อัลมอนด์ป่นละเอียด', 'เนยสดฝรั่งเศส', 'แยมผลไม้โฮมเมด', 'พิสตาชิโออบหอม'],
    allergens: 'ถั่วเปลือกแข็ง, ไข่ไก่, นม',
    featured: true,
    image: '/src/assets/images/pastry_macaron_box_1798177968164.jpg',
    imageAlt: 'มาการองสีพาสเทลหลากสีจัดเรียงในกล่องผ้าลินินผูกโบสีชมพู',
    accentTone: 'cream',
    variants: [
      { id: 'box-6', label: 'กล่อง 6 ชิ้น', priceDelta: -180 },
      { id: 'box-12', label: 'กล่อง 12 ชิ้น (ผูกโบ)', priceDelta: 0 },
    ],
  },
  {
    id: 'pink-cream-rigatoni',
    name: 'ริกาโตนีครีมโรสบูร์ราตา',
    englishName: 'Pink Cream Burrata Rigatoni',
    category: 'savory',
    categoryLabel: 'อาหารจานอร่อย',
    price: 265,
    note: 'เชฟแนะนำ',
    description: 'พาสต้าเส้นหนุบคลุกซอสครีมมะเขือเทศและบีทรูทสีชมพูละมุน ท็อปชีสบูร์ราตาสด',
    ingredients: ['เส้นริกาโตนีนำเข้า', 'ซอสมะเขือเทศอบและบีทรูท', 'ชีสบูร์ราตาสด', 'โหระพาอิตาเลียน'],
    allergens: 'แป้งสาลี, นม',
    featured: true,
    image: '/src/assets/images/dish_pink_cream_pasta_1798177969169.jpg',
    imageAlt: 'พาสต้าริกาโตนีซอสครีมสีชมพูอ่อนท็อปชีสบูร์ราตาและใบโหระพาสด',
    accentTone: 'pink',
    variants: [
      { id: 'regular', label: 'จานปกติ', priceDelta: 0 },
      { id: 'extra-burrata', label: 'เพิ่มชีสบูร์ราตา', priceDelta: 75 },
    ],
  },
  {
    id: 'mango-cream-croissant',
    name: 'ครัวซองต์มะม่วงสุกครีมวานิลลา',
    englishName: 'Thai Mango Cream Croissant',
    category: 'pastry',
    categoryLabel: 'ขนมอบและมาการอง',
    price: 145,
    note: 'อบใหม่ทุกเช้า',
    description: 'ครัวซองต์เนยสดกรอบนอกนุ่มใน สอดไส้มะม่วงน้ำดอกไม้สุกหอมและครีมคัสตาร์ดสด',
    ingredients: ['แป้งครัวซองต์ฝรั่งเศส', 'เนยสดแท้ 84%', 'มะม่วงน้ำดอกไม้สุก', 'ครีมวานิลลาโฮมเมด'],
    allergens: 'แป้งสาลี, ไข่ไก่, นม',
    featured: true,
    image: '/src/assets/images/dessert_mango_croissant_1798177968903.jpg',
    imageAlt: 'ครัวซองต์สีทองกรอบสอดไส้มะม่วงสุกและวิปครีมวานิลลาโรยน้ำตาลไอซิ่ง',
    accentTone: 'mango',
    variants: [
      { id: 'single', label: '1 ชิ้น', priceDelta: 0 },
      { id: 'duo', label: 'ชุด 2 ชิ้น', priceDelta: 125 },
    ],
  },
  {
    id: 'strawberry-milk-duo',
    name: 'นมสดสตรอว์เบอร์รี & มัทฉะพิงค์ลาเต้',
    englishName: 'Strawberry Cream Milk & Matcha Latte',
    category: 'drink',
    categoryLabel: 'เครื่องดื่ม',
    price: 125,
    note: 'สดชื่นไม่เลี่ยน',
    description: 'ซอสสตรอว์เบอร์รีเคี่ยวสดผสมนมสดเนื้อนุ่ม เลือกจับคู่โฟมครีมหรือมัทฉะเกรดพิธีชง',
    ingredients: ['สตรอว์เบอร์รีเพียวเร่', 'นมสดแท้เต็มมันเนย', 'มัทฉะอุจิ', 'ฟองครีมนุ่ม'],
    allergens: 'นม',
    featured: true,
    image: '/src/assets/images/drink_strawberry_milk_1798177968152.jpg',
    imageAlt: 'แก้วเครื่องดื่มนมสดสตรอว์เบอร์รีและมัทฉะสตรอว์เบอร์รีลาเต้สามชั้นบนโต๊ะครีม',
    accentTone: 'matcha',
    variants: [
      { id: 'milk-25', label: 'นมสดสตรอว์เบอร์รี (หวานน้อย 25%)', priceDelta: 0 },
      { id: 'milk-50', label: 'นมสดสตรอว์เบอร์รี (หวานกำลังดี 50%)', priceDelta: 0 },
      { id: 'matcha-pink', label: 'มัทฉะสตรอว์เบอร์รีลาเต้', priceDelta: 20 },
    ],
  },
  // Secondary tasting-menu ledger items (clean typographic cards, no missing image slots)
  {
    id: 'yuzu-crepe-cake',
    name: 'เครปเค้กส้มยูซุครีมสด',
    englishName: 'Yuzu Crepe Cake',
    category: 'cake',
    categoryLabel: 'เค้กและทาร์ต',
    price: 155,
    note: 'หอมสดชื่น',
    description: 'แผ่นเครปบางนุ่ม 18 ชั้น สลับครีมสดและแยมส้มยูซุรสเปรี้ยวหวานลงตัว',
    ingredients: ['แผ่นเครปไข่สด', 'แยมส้มยูซุญี่ปุ่น', 'ครีมสดแท้'],
    allergens: 'แป้งสาลี, ไข่ไก่, นม',
    featured: false,
    variants: [
      { id: 'slice', label: 'ชิ้นเดี่ยว', priceDelta: 0 },
      { id: 'pair', label: 'คู่ชาดอกคาโมมายล์', priceDelta: 75 },
    ],
  },
  {
    id: 'peach-blossom-tart',
    name: 'ทาร์ตลูกพีชครีมอัลมอนด์',
    englishName: 'White Peach Almond Tart',
    category: 'cake',
    categoryLabel: 'เค้กและทาร์ต',
    price: 170,
    note: 'ตามฤดูกาล',
    description: 'ฐานทาร์ตหอมเนยอบกรอบ เติมครีมอัลมอนด์และลูกพีชขาวเนื้อฉ่ำหวานอ่อนๆ',
    ingredients: ['แป้งทาร์ตเนยสด', 'อัลมอนด์ครีม', 'ลูกพีชขาว', 'น้ำผึ้งดอกลำไย'],
    allergens: 'แป้งสาลี, ถั่วเปลือกแข็ง, นม, ไข่ไก่',
    featured: false,
    variants: [
      { id: 'mini', label: 'ทาร์ตเดี่ยว', priceDelta: 0 },
      { id: 'box-2', label: 'กล่องคู่ 2 ชิ้น', priceDelta: 155 },
    ],
  },
  {
    id: 'salmon-eggs-benedict',
    name: 'แซลมอนรมควันเบเนดิกต์',
    englishName: 'Smoked Salmon Eggs Benedict',
    category: 'savory',
    categoryLabel: 'อาหารจานอร่อย',
    price: 290,
    note: 'เสิร์ฟทั้งวัน',
    description: 'บริยอชปิ้งเนย ไข่ลวกเยิ้ม แซลมอนรมควัน และซอสฮอลแลนเดสเลมอนนุ่มละมุน',
    ingredients: ['ขนมปังบริยอชโฮมเมด', 'แซลมอนรมควัน', 'ไข่ไก่ออร์แกนิก', 'ซอสฮอลแลนเดส'],
    allergens: 'แป้งสาลี, ปลา, ไข่ไก่, นม',
    featured: false,
    variants: [
      { id: 'standard', label: 'เสิร์ฟคู่สลัดผักสด', priceDelta: 0 },
      { id: 'avocado', label: 'เพิ่มอะโวคาโดสด', priceDelta: 55 },
    ],
  },
  {
    id: 'truffle-brioche-toast',
    name: 'โทสต์ทรัฟเฟิลครีมชีสและเห็ดย่าง',
    englishName: 'Truffle Mushroom Cream Toast',
    category: 'savory',
    categoryLabel: 'อาหารจานอร่อย',
    price: 235,
    note: 'อุ่นร้อนจากเตา',
    description: 'ขนมปังโชกุปังแผ่นหนาปิ้งกรอบนอกนุ่มใน ราดซอสเห็ดผัดเนยและทรัฟเฟิลออยล์',
    ingredients: ['ขนมปังโชกุปัง', 'เห็ดรวมผัดเนย', 'ครีมชีส', 'น้ำมันทรัฟเฟิล'],
    allergens: 'แป้งสาลี, นม',
    featured: false,
    variants: [
      { id: 'standard', label: 'จานปกติ', priceDelta: 0 },
      { id: 'egg', label: 'เพิ่มไข่ออนเซ็น', priceDelta: 30 },
    ],
  },
  {
    id: 'honey-butter-scone',
    name: 'สโคนเนยน้ำผึ้งและแยมเบอร์รี',
    englishName: 'Honey Butter Scone Set',
    category: 'pastry',
    categoryLabel: 'ขนมอบและมาการอง',
    price: 135,
    note: 'เสิร์ฟพร้อมคล็อตเต็ดครีม',
    description: 'สโคนเนื้อร่วนหอมเนยสด เสิร์ฟคู่แยมเบอร์รีรวมเคี่ยวเองและครีมสดเนื้อเข้ม',
    ingredients: ['แป้งสาลี', 'เนยสดฝรั่งเศส', 'น้ำผึ้งป่า', 'แยมมิกซ์เบอร์รี'],
    allergens: 'แป้งสาลี, นม, ไข่ไก่',
    featured: false,
    variants: [
      { id: 'set-2', label: 'ชุด 2 ชิ้น', priceDelta: 0 },
      { id: 'set-4', label: 'ชุด 4 ชิ้น', priceDelta: 115 },
    ],
  },
  {
    id: 'rose-milk-tea',
    name: 'ชานมกุหลาบน้ำผึ้งดอกไม้',
    englishName: 'Blossom Rose Milk Tea',
    category: 'drink',
    categoryLabel: 'เครื่องดื่ม',
    price: 110,
    note: 'กลิ่นหอมอ่อนโยน',
    description: 'ชาอัสสัมชงสดผสมน้ำผึ้งดอกไม้และกลีบกุหลาบออร์แกนิก รสนุ่มละมุนดื่มง่าย',
    ingredients: ['ใบชาอัสสัม', 'กลีบกุหลาบแห้ง', 'นมสด', 'น้ำผึ้งธรรมชาติ'],
    allergens: 'นม',
    featured: false,
    variants: [
      { id: 'iced-25', label: 'เย็น (หวานน้อย 25%)', priceDelta: 0 },
      { id: 'iced-50', label: 'เย็น (หวานปกติ 50%)', priceDelta: 0 },
      { id: 'hot', label: 'ร้อน (เสิร์ฟกาเล็ก)', priceDelta: 10 },
    ],
  },
  {
    id: 'peach-soda',
    name: 'พีชเลมอนโซดา',
    englishName: 'White Peach Lemon Soda',
    category: 'drink',
    categoryLabel: 'เครื่องดื่ม',
    price: 95,
    note: 'ซ่าสดใส',
    description: 'น้ำเชื่อมลูกพีชขาวโฮมเมดผสมน้ำมะนาวสดและโซดาเย็นจัด แต่งด้วยโรสแมรี',
    ingredients: ['ลูกพีชขาว', 'เลมอนสด', 'โซดา', 'โรสแมรี'],
    allergens: 'ไม่มีสารก่อภูมิแพ้หลัก',
    featured: false,
    variants: [
      { id: 'regular', label: 'เย็น (หวานกำลังดี)', priceDelta: 0 },
      { id: 'less', label: 'เย็น (หวานน้อย)', priceDelta: 0 },
    ],
  },
];

export const GIFT_BOX_OPTIONS: GiftBoxOption[] = [
  { id: 'gb-strawberry', name: 'ชูครีมสตรอว์เบอร์รี', flavorNote: 'ครีมสดวานิลลากับแยมเบอร์รี', swatchHex: '#F3B4C5' },
  { id: 'gb-mango', name: 'ทาร์ตมะม่วงน้ำดอกไม้', flavorNote: 'มะม่วงสุกหอมหวานอมเปรี้ยว', swatchHex: '#F8D487' },
  { id: 'gb-pistachio', name: 'มาการองพิสตาชิโอ', flavorNote: 'หอมมันถั่วพิสตาชิโอแท้', swatchHex: '#C8DFB6' },
  { id: 'gb-rose', name: 'มาเดอลีนกุหลาบน้ำผึ้ง', flavorNote: 'เนื้อเค้กนุ่มชุ่มเนยกลิ่นดอกไม้', swatchHex: '#F6CED9' },
  { id: 'gb-vanilla', name: 'คาเนเล่วานิลลาครีม', flavorNote: 'ผิวนอกหอมกรอบเนื้อในหนึบ', swatchHex: '#EED4B7' },
  { id: 'gb-yuzu', name: 'เค้กเลมอนยูซุเกลซ', flavorNote: 'สดชื่นหวานซ่อนเปรี้ยว', swatchHex: '#FCE8A6' },
];

export const KITCHEN_PILLARS = [
  {
    index: '01.',
    title: 'วัตถุดิบสดจากฟาร์มท้องถิ่น',
    body: 'เราเลือกใช้สตรอว์เบอร์รีสด มะม่วงน้ำดอกไม้ และไข่ไก่ออร์แกนิกส่งตรงจากฟาร์มประจำทุกสัปดาห์ ผสานกับเนยสดและวิปครีมคุณภาพดี',
  },
  {
    index: '02.',
    title: 'หวานกำลังดี ไม่เลี่ยน',
    body: 'ทุกสูตรขนมปรับลดความหวานเพื่อให้ได้กลิ่นหอมแท้ของผลไม้และครีมสด สามารถทานคู่กาแฟ ชา หรือปิดท้ายมื้ออาหารได้อย่างสบายใจ',
  },
  {
    index: '03.',
    title: 'อบและปรุงสดใหม่วันต่อวัน',
    body: 'ครัวเปิดให้บริการตั้งแต่เช้าตรู่ ขนมอบและพาสต้าปรุงจานต่อจาน ไม่มีของค้างคืน เพื่อให้ทุกคำยังคงความละมุนเหมือนออกจากเตาใหม่',
  },
];

export function formatBaht(amount: number): string {
  return `฿${amount.toLocaleString('th-TH')}`;
}
