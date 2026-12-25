import { AlertCircle, ArrowLeft, Loader2, ShieldCheck } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { HERO_IMAGE } from '../data/menu';
import { ProductImage } from './ProductImage';

interface LoginPageProps {
  onBack: () => void;
  onSuccess: () => void;
}

function GoogleMark() {
  return (
    <svg viewBox="0 0 24 24" className="w-5 h-5 shrink-0" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      />
    </svg>
  );
}

export function LoginPage({ onBack, onSuccess }: LoginPageProps) {
  const { signInWithGoogle, isSigningIn, authError, clearAuthError } = useAuth();

  const handleGoogleLogin = async () => {
    const ok = await signInWithGoogle();
    if (ok) {
      onSuccess();
    }
  };

  return (
    <section className="py-12 md:py-20 bg-[#FCEEF1]/45 min-h-[calc(100vh-4rem)] flex items-center">
      <div className="max-w-[1000px] w-full mx-auto px-6">
        <button
          type="button"
          onClick={() => {
            clearAuthError();
            onBack();
          }}
          className="inline-flex items-center gap-2 text-sm font-medium text-[#6E5258] hover:text-[#C93F67] transition-colors mb-6 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>กลับหน้าแรก</span>
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-12 bg-[#FFFBF6] rounded-[28px] border border-[#EED9DF] overflow-hidden shadow-[0_18px_48px_-24px_rgba(62,39,43,0.16)] items-stretch">
          {/* Left editorial visual */}
          <div className="lg:col-span-6 relative min-h-[260px] lg:min-h-[500px] bg-[#FCEEF1]">
            <ProductImage
              src={HERO_IMAGE.src}
              alt={HERO_IMAGE.alt}
              fallbackTitle="ละมุน — ยินดีต้อนรับ"
              className="w-full h-full object-cover"
            />
            <div
              className="absolute inset-0 bg-gradient-to-t from-[#2C181C]/80 via-[#2C181C]/25 to-transparent"
              aria-hidden="true"
            />
            <div className="absolute bottom-0 left-0 right-0 p-7 md:p-9 text-[#FFFBF6]">
              <p className="text-xs tracking-wide text-[#FCEEF1]/90 mb-2">
                สมาชิกร้านละมุน · อบสดใหม่ทุกวัน
              </p>
              <h2 className="font-display text-2xl md:text-[26px] font-medium leading-snug">
                เก็บทุกคำสั่งซื้อและคิวจองของคุณไว้ในที่เดียว
              </h2>
              <p className="text-sm text-[#FFFBF6]/85 mt-2 leading-relaxed">
                ดูประวัติเค้กที่เคยสั่ง ตรวจสอบคิวจองโต๊ะ และสั่งซ้ำครั้งถัดไปได้ง่ายยิ่งขึ้น
              </p>
            </div>
          </div>

          {/* Right sign-in panel */}
          <div className="lg:col-span-6 p-8 md:p-12 flex flex-col justify-center">
            <div>
              <p className="font-display text-2xl font-semibold text-[#C93F67] mb-5">
                ละมุน
              </p>
              <h1 className="font-display text-3xl font-medium text-[#3E272B] leading-tight">
                เข้าสู่ระบบสมาชิก
              </h1>
              <p className="text-[15px] text-[#6E5258] leading-relaxed mt-3">
                ยินดีต้อนรับค่ะ เข้าสู่ระบบอย่างรวดเร็วด้วยบัญชี Google
                เพื่อบันทึกประวัติการสั่งซื้อและการจองเค้กของคุณ
              </p>

              {authError && (
                <div
                  role="alert"
                  className="mt-6 p-3.5 rounded-2xl bg-[#FCEEF1] border border-[#E7B6C5] text-sm text-[#7E203C] flex items-start gap-2.5"
                >
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-[#C93F67]" aria-hidden="true" />
                  <span>{authError}</span>
                </div>
              )}

              <div className="mt-8 space-y-4">
                <button
                  type="button"
                  disabled={isSigningIn}
                  onClick={handleGoogleLogin}
                  className="w-full h-12 px-5 rounded-full bg-white border border-[#E2C8D0] text-[#3E272B] text-[15px] font-medium hover:bg-[#FCEEF1] hover:border-[#C93F67] disabled:opacity-60 disabled:cursor-not-allowed transition-all inline-flex items-center justify-center gap-3 shadow-sm cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#C93F67]"
                >
                  {isSigningIn ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin text-[#C93F67]" aria-hidden="true" />
                      <span>กำลังเข้าสู่ระบบ...</span>
                    </>
                  ) : (
                    <>
                      <GoogleMark />
                      <span>เข้าสู่ระบบด้วย Google</span>
                    </>
                  )}
                </button>

                <div className="pt-4 border-t border-[#F0DDE2] flex items-start gap-2.5 text-xs text-[#6E5258] leading-relaxed">
                  <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5 text-[#C93F67]" aria-hidden="true" />
                  <span>
                    ปลอดภัยด้วยระบบยืนยันตัวตนจาก Google ไม่มีการเก็บรหัสผ่าน
                    และข้อมูลคำสั่งซื้อจะแสดงเฉพาะบัญชีของคุณเท่านั้น
                  </span>
                </div>
              </div>

              <div className="mt-8 pt-6 border-t border-[#F0DDE2] space-y-2 text-sm text-[#6E5258]">
                <p className="font-medium text-[#3E272B]">สิทธิประโยชน์เมื่อเข้าสู่ระบบ</p>
                <p>01. บันทึกและดูประวัติคำสั่งซื้อขนมและอาหารย้อนหลัง</p>
                <p>02. ติดตามและจัดการรายการจองโต๊ะหรือเค้กปอนด์</p>
                <p>03. กรอกชื่อและข้อมูลติดต่อสะดวกขึ้นในหน้าสั่งซื้อ</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
