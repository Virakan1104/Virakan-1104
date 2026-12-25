import { CalendarCheck2, CheckCircle2 } from 'lucide-react';
import { FormEvent, useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { saveReservationToFirestore } from '../lib/firebase';

type ReserveMode = 'table' | 'cake';

export function ReservationSection() {
  const { user } = useAuth();
  const [mode, setMode] = useState<ReserveMode>('table');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [date, setDate] = useState('2026-12-26');
  const [time, setTime] = useState('14:00');
  const [guests, setGuests] = useState('2');
  const [cakeFlavor, setCakeFlavor] = useState('สตรอว์เบอร์รีชอร์ตเค้กครีมสด (1 ปอนด์)');
  const [note, setNote] = useState('');
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (user?.displayName && !name) {
      setName(user.displayName);
    }
  }, [user, name]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    const code = Math.floor(100 + Math.random() * 900);
    const refCode = `BK-${code}`;
    const details = mode === 'table' ? `โต๊ะสำหรับ ${guests} ท่าน` : cakeFlavor;

    if (user && user.emailVerified) {
      try {
        await saveReservationToFirestore(user, {
          refCode,
          mode,
          name,
          phone,
          date,
          time,
          details,
          note,
        });
      } catch (err) {
        console.error('Reservation save failed:', err);
      }
    }

    setSubmitting(false);
    setSubmittedRef(refCode);
  };

  const handleReset = () => {
    setSubmittedRef(null);
    setNote('');
  };

  return (
    <section id="reserve" className="py-20 md:py-24 bg-[#FCEEF1]/65 border-t border-[#EED9DF]">
      <div className="max-w-[1200px] mx-auto px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left column copy */}
          <div className="lg:col-span-5 space-y-5">
            <p className="text-sm text-[#6E5258]">จองล่วงหน้า · ร้านละมุน อารีย์</p>
            <h2 className="font-display text-3xl md:text-4xl font-medium text-[#3E272B] leading-tight">
              จองโต๊ะมื้ออร่อย หรือสั่งเค้กวันเกิดล่วงหน้า
            </h2>
            <p className="text-[15px] text-[#6E5258] leading-relaxed">
              แวะมานั่งจิบชาคู่เค้กนุ่มๆ ในบรรยากาศอบอุ่นสีครีมชมพู
              หรือให้ทีมเชฟจัดทำเค้กปอนด์สดใหม่สำหรับวันพิเศษของคุณ
              แนะนำสั่งจองเค้กล่วงหน้าอย่างน้อย 2 วัน
            </p>

            <div className="pt-4 border-t border-[#E6CDD5] space-y-3 text-sm text-[#3E272B]">
              <div className="flex justify-between gap-4">
                <span className="text-[#6E5258]">เปิดให้บริการ</span>
                <span className="tabular-nums font-medium">ทุกวัน 09:00 – 20:00 น.</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-[#6E5258]">โทรศัพท์</span>
                <span className="tabular-nums font-medium">02-619-4428</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-[#6E5258]">ที่ตั้ง</span>
                <span className="text-right font-medium">ซอยอารีย์ 4 (ฝั่งเหนือ) กรุงเทพฯ</span>
              </div>
            </div>
          </div>

          {/* Right column form */}
          <div className="lg:col-span-7 bg-[#FFFBF6] rounded-[24px] border border-[#EED9DF] p-6 md:p-9">
            {submittedRef ? (
              <div className="py-10 text-center space-y-4">
                <div className="w-14 h-14 mx-auto rounded-full bg-[#FCEEF1] text-[#C93F67] flex items-center justify-center">
                  <CheckCircle2 className="w-8 h-8" aria-hidden="true" />
                </div>
                <p className="text-xs text-[#6E5258] tabular-nums">
                  รหัสการจอง {submittedRef}
                </p>
                <h3 className="font-display text-2xl font-medium text-[#3E272B]">
                  {mode === 'table' ? 'รับคำขอจองโต๊ะเรียบร้อยแล้ว' : 'รับคำสั่งจองเค้กเรียบร้อยแล้ว'}
                </h3>
                <p className="text-sm text-[#6E5258] max-w-md mx-auto leading-relaxed">
                  ขอบคุณคุณ{name || 'ลูกค้า'} เราจะติดต่อกลับที่เบอร์{' '}
                  <span className="tabular-nums font-medium text-[#3E272B]">{phone}</span>{' '}
                  เพื่อยืนยันคิววันที่ <span className="tabular-nums">{date}</span> เวลา{' '}
                  <span className="tabular-nums">{time}</span> น.
                </p>
                <button
                  type="button"
                  onClick={handleReset}
                  className="mt-2 h-11 px-6 rounded-full border border-[#EED9DF] text-sm font-medium text-[#3E272B] hover:bg-[#FCEEF1] transition-colors cursor-pointer"
                >
                  จองรายการอื่นเพิ่มเติม
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                {/* Segmented mode selector */}
                <div
                  className="inline-flex p-1 rounded-full bg-[#F7E8EC]"
                  role="tablist"
                  aria-label="ประเภทการจอง"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={mode === 'table'}
                    onClick={() => setMode('table')}
                    className={`px-5 py-2 min-h-[40px] rounded-full text-sm font-medium transition-colors whitespace-nowrap cursor-pointer ${
                      mode === 'table'
                        ? 'bg-white text-[#3E272B] shadow-sm'
                        : 'text-[#6E5258] hover:text-[#3E272B]'
                    }`}
                  >
                    จองโต๊ะที่ร้าน
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={mode === 'cake'}
                    onClick={() => setMode('cake')}
                    className={`px-5 py-2 min-h-[40px] rounded-full text-sm font-medium transition-colors whitespace-nowrap cursor-pointer ${
                      mode === 'cake'
                        ? 'bg-white text-[#3E272B] shadow-sm'
                        : 'text-[#6E5258] hover:text-[#3E272B]'
                    }`}
                  >
                    สั่งจองเค้กปอนด์
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="res-name" className="block text-sm font-medium text-[#3E272B] mb-1.5">
                      ชื่อผู้จอง
                    </label>
                    <input
                      id="res-name"
                      required
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="เช่น พิมพ์ชนก สายบัว"
                      className="w-full h-11 px-4 rounded-xl bg-white border border-[#EED9DF] text-sm text-[#3E272B] focus:outline-none focus:border-[#C93F67] focus:ring-2 focus:ring-[#F7DDE4]"
                    />
                  </div>
                  <div>
                    <label htmlFor="res-phone" className="block text-sm font-medium text-[#3E272B] mb-1.5">
                      เบอร์โทรศัพท์
                    </label>
                    <input
                      id="res-phone"
                      required
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="08X-XXX-XXXX"
                      className="w-full h-11 px-4 rounded-xl bg-white border border-[#EED9DF] text-sm text-[#3E272B] tabular-nums focus:outline-none focus:border-[#C93F67] focus:ring-2 focus:ring-[#F7DDE4]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="res-date" className="block text-sm font-medium text-[#3E272B] mb-1.5">
                      {mode === 'table' ? 'วันที่ต้องการมาทาน' : 'วันที่ต้องการรับเค้ก'}
                    </label>
                    <input
                      id="res-date"
                      required
                      type="date"
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      className="w-full h-11 px-4 rounded-xl bg-white border border-[#EED9DF] text-sm text-[#3E272B] tabular-nums focus:outline-none focus:border-[#C93F67] focus:ring-2 focus:ring-[#F7DDE4]"
                    />
                  </div>
                  <div>
                    <label htmlFor="res-time" className="block text-sm font-medium text-[#3E272B] mb-1.5">
                      ช่วงเวลา
                    </label>
                    <select
                      id="res-time"
                      value={time}
                      onChange={(e) => setTime(e.target.value)}
                      className="w-full h-11 px-4 rounded-xl bg-white border border-[#EED9DF] text-sm text-[#3E272B] tabular-nums focus:outline-none focus:border-[#C93F67] focus:ring-2 focus:ring-[#F7DDE4]"
                    >
                      <option value="10:30">10:30 น.</option>
                      <option value="12:00">12:00 น.</option>
                      <option value="14:00">14:00 น.</option>
                      <option value="16:00">16:00 น.</option>
                      <option value="18:00">18:00 น.</option>
                    </select>
                  </div>
                </div>

                {mode === 'table' ? (
                  <div>
                    <label htmlFor="res-guests" className="block text-sm font-medium text-[#3E272B] mb-1.5">
                      จำนวนที่นั่ง
                    </label>
                    <select
                      id="res-guests"
                      value={guests}
                      onChange={(e) => setGuests(e.target.value)}
                      className="w-full h-11 px-4 rounded-xl bg-white border border-[#EED9DF] text-sm text-[#3E272B] tabular-nums focus:outline-none focus:border-[#C93F67] focus:ring-2 focus:ring-[#F7DDE4]"
                    >
                      <option value="1">1 ท่าน</option>
                      <option value="2">2 ท่าน</option>
                      <option value="3">3 ท่าน</option>
                      <option value="4">4 ท่าน</option>
                      <option value="6">5 – 6 ท่าน</option>
                      <option value="8">7 – 8 ท่าน</option>
                    </select>
                  </div>
                ) : (
                  <div>
                    <label htmlFor="res-flavor" className="block text-sm font-medium text-[#3E272B] mb-1.5">
                      รสชาติและขนาดเค้ก
                    </label>
                    <select
                      id="res-flavor"
                      value={cakeFlavor}
                      onChange={(e) => setCakeFlavor(e.target.value)}
                      className="w-full h-11 px-4 rounded-xl bg-white border border-[#EED9DF] text-sm text-[#3E272B] focus:outline-none focus:border-[#C93F67] focus:ring-2 focus:ring-[#F7DDE4]"
                    >
                      <option value="สตรอว์เบอร์รีชอร์ตเค้กครีมสด (1 ปอนด์)">
                        สตรอว์เบอร์รีชอร์ตเค้กครีมสด (1 ปอนด์ · ฿790)
                      </option>
                      <option value="สตรอว์เบอร์รีชอร์ตเค้กครีมสด (2 ปอนด์)">
                        สตรอว์เบอร์รีชอร์ตเค้กครีมสด (2 ปอนด์ · ฿1,490)
                      </option>
                      <option value="เครปเค้กส้มยูซุครีมสด (1 ปอนด์)">
                        เครปเค้กส้มยูซุครีมสด (1 ปอนด์ · ฿820)
                      </option>
                      <option value="ทาร์ตลูกพีชครีมอัลมอนด์ (กล่องใหญ่ 8 ชิ้น)">
                        ทาร์ตลูกพีชครีมอัลมอนด์ (กล่องใหญ่ 8 ชิ้น · ฿960)
                      </option>
                    </select>
                  </div>
                )}

                <div>
                  <label htmlFor="res-note" className="block text-sm font-medium text-[#3E272B] mb-1.5">
                    {mode === 'table' ? 'หมายเหตุเพิ่มเติม (เช่น โต๊ะริมหน้าต่าง)' : 'ข้อความเขียนหน้าเค้กหรือคำขอพิเศษ'}
                  </label>
                  <input
                    id="res-note"
                    type="text"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder={
                      mode === 'table' ? 'เช่น ต้องการเก้าอี้เด็ก หรือมุมถ่ายรูปแสงสวย' : 'เช่น Happy Birthday Ploy, หวานน้อย'
                    }
                    className="w-full h-11 px-4 rounded-xl bg-white border border-[#EED9DF] text-sm text-[#3E272B] placeholder:text-[#9A7F85] focus:outline-none focus:border-[#C93F67] focus:ring-2 focus:ring-[#F7DDE4]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full h-12 rounded-full bg-[#C93F67] text-white text-sm font-medium hover:bg-[#AE3156] disabled:opacity-60 active:scale-[0.99] transition-all inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <CalendarCheck2 className="w-4 h-4" aria-hidden="true" />
                  <span>
                    {submitting
                      ? 'กำลังส่งข้อมูล...'
                      : mode === 'table'
                        ? 'ส่งคำขอจองโต๊ะ'
                        : 'ส่งคำสั่งจองเค้ก'}
                  </span>
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
