import { ArrowLeft, CalendarCheck2, Loader2, LogOut, ShoppingBag, UserRound } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { formatBaht } from '../data/menu';
import {
  SavedOrder,
  SavedReservation,
  cancelReservationInFirestore,
  fetchUserOrders,
  fetchUserReservations,
} from '../lib/firebase';

interface AccountPageProps {
  onBack: () => void;
  onGoMenu: () => void;
  onGoReserve: () => void;
  onSignedOut: () => void;
}

const ORDER_STATUS_LABEL: Record<SavedOrder['status'], string> = {
  confirmed: 'ยืนยันคำสั่งซื้อแล้ว',
  preparing: 'กำลังจัดเตรียม',
  delivered: 'จัดส่งแล้ว',
  cancelled: 'ยกเลิกแล้ว',
};

const RES_STATUS_LABEL: Record<SavedReservation['status'], string> = {
  pending: 'รอยืนยันคิว',
  confirmed: 'ยืนยันคิวแล้ว',
  cancelled: 'ยกเลิกแล้ว',
};

export function AccountPage({ onBack, onGoMenu, onGoReserve, onSignedOut }: AccountPageProps) {
  const { user, signOutUser } = useAuth();
  const [tab, setTab] = useState<'orders' | 'reservations'>('orders');
  const [orders, setOrders] = useState<SavedOrder[]>([]);
  const [reservations, setReservations] = useState<SavedReservation[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorText, setErrorText] = useState<string | null>(null);
  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const [avatarError, setAvatarError] = useState(false);

  const loadAccountData = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setErrorText(null);
    try {
      const [loadedOrders, loadedReservations] = await Promise.all([
        fetchUserOrders(user.uid),
        fetchUserReservations(user.uid),
      ]);
      setOrders(loadedOrders);
      setReservations(loadedReservations);
    } catch {
      setErrorText('ไม่สามารถโหลดประวัติได้ในขณะนี้ กรุณาลองรีเฟรชอีกครั้งค่ะ');
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    void loadAccountData();
  }, [loadAccountData]);

  if (!user) return null;

  const displayName = user.displayName || user.email?.split('@')[0] || 'สมาชิกละมุน';
  const initial = displayName.trim().charAt(0).toUpperCase() || 'ล';

  const handleSignOut = async () => {
    await signOutUser();
    onSignedOut();
  };

  const handleCancelReservation = async (resId: string) => {
    setCancellingId(resId);
    try {
      await cancelReservationInFirestore(user.uid, resId);
      setReservations((prev) =>
        prev.map((item) => (item.id === resId ? { ...item, status: 'cancelled' } : item))
      );
    } catch {
      setErrorText('ไม่สามารถยกเลิกรายการจองได้ กรุณาลองใหม่อีกครั้งค่ะ');
    } finally {
      setCancellingId(null);
    }
  };

  return (
    <section className="py-12 md:py-16 bg-[#FCEEF1]/45 min-h-[calc(100vh-4rem)]">
      <div className="max-w-[960px] mx-auto px-6">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-sm font-medium text-[#6E5258] hover:text-[#C93F67] transition-colors mb-6 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>กลับหน้าแรก</span>
        </button>

        {/* Profile Summary Card */}
        <div className="bg-[#FFFBF6] rounded-[24px] border border-[#EED9DF] p-6 md:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="flex items-center gap-4 min-w-0">
            {user.photoURL && !avatarError ? (
              <img
                src={user.photoURL}
                alt={displayName}
                referrerPolicy="no-referrer"
                onError={() => setAvatarError(true)}
                className="w-16 h-16 rounded-full object-cover border border-[#EED9DF] shrink-0"
              />
            ) : (
              <div className="w-16 h-16 rounded-full bg-[#FCEEF1] border border-[#EED9DF] flex items-center justify-center text-[#C93F67] font-display text-2xl font-medium shrink-0">
                {initial || <UserRound className="w-7 h-7" />}
              </div>
            )}
            <div className="min-w-0">
              <p className="text-xs text-[#6E5258]">สมาชิกร้านละมุน</p>
              <h1 className="font-display text-2xl font-medium text-[#3E272B] truncate">
                {displayName}
              </h1>
              <p className="text-sm text-[#6E5258] truncate">{user.email}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleSignOut}
            className="inline-flex items-center justify-center gap-2 h-11 px-5 rounded-full border border-[#EED9DF] bg-white text-sm font-medium text-[#3E272B] hover:bg-[#FCEEF1] hover:border-[#C93F67] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <LogOut className="w-4 h-4" aria-hidden="true" />
            <span>ออกจากระบบ</span>
          </button>
        </div>

        {/* History Tabs */}
        <div className="mt-8 bg-[#FFFBF6] rounded-[24px] border border-[#EED9DF] overflow-hidden">
          <div className="px-6 pt-5 pb-4 border-b border-[#EED9DF] flex flex-wrap items-center justify-between gap-4">
            <div className="inline-flex p-1 rounded-full bg-[#F7E8EC]" role="tablist">
              <button
                type="button"
                role="tab"
                aria-selected={tab === 'orders'}
                onClick={() => setTab('orders')}
                className={`px-4 py-2 min-h-[40px] rounded-full text-sm font-medium transition-colors whitespace-nowrap cursor-pointer tabular-nums ${
                  tab === 'orders'
                    ? 'bg-white text-[#3E272B] shadow-sm'
                    : 'text-[#6E5258] hover:text-[#3E272B]'
                }`}
              >
                ประวัติคำสั่งซื้อ ({orders.length})
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={tab === 'reservations'}
                onClick={() => setTab('reservations')}
                className={`px-4 py-2 min-h-[40px] rounded-full text-sm font-medium transition-colors whitespace-nowrap cursor-pointer tabular-nums ${
                  tab === 'reservations'
                    ? 'bg-white text-[#3E272B] shadow-sm'
                    : 'text-[#6E5258] hover:text-[#3E272B]'
                }`}
              >
                รายการจองของฉัน ({reservations.length})
              </button>
            </div>
          </div>

          <div className="p-6">
            {errorText && (
              <div className="mb-4 p-3.5 rounded-xl bg-[#FCEEF1] border border-[#E7B6C5] text-sm text-[#7E203C]">
                {errorText}
              </div>
            )}

            {loading ? (
              <div className="py-12 flex items-center justify-center gap-2.5 text-sm text-[#6E5258]">
                <Loader2 className="w-4 h-4 animate-spin text-[#C93F67]" aria-hidden="true" />
                <span>กำลังโหลดข้อมูลของคุณ...</span>
              </div>
            ) : tab === 'orders' ? (
              orders.length === 0 ? (
                <div className="py-12 text-center space-y-3">
                  <div className="w-12 h-12 mx-auto rounded-full bg-[#FCEEF1] text-[#C93F67] flex items-center justify-center">
                    <ShoppingBag className="w-6 h-6" aria-hidden="true" />
                  </div>
                  <p className="font-display text-lg text-[#3E272B]">ยังไม่มีประวัติคำสั่งซื้อ</p>
                  <p className="text-sm text-[#6E5258]">
                    เมื่อสั่งเค้กหรืออาหารขณะเข้าสู่ระบบ รายการจะถูกบันทึกไว้ที่นี่อัตโนมัติ
                  </p>
                  <button
                    type="button"
                    onClick={onGoMenu}
                    className="mt-2 px-5 h-10 rounded-full bg-[#C93F67] text-white text-sm font-medium hover:bg-[#AE3156] transition-colors cursor-pointer"
                  >
                    เลือกดูเมนูแนะนำ
                  </button>
                </div>
              ) : (
                <ul className="divide-y divide-[#F0DDE2]">
                  {orders.map((order) => (
                    <li key={order.id} className="py-5 first:pt-1 last:pb-1 space-y-2">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <p className="text-xs text-[#6E5258] tabular-nums">
                          {order.orderNumber} · {order.createdAtLabel} · {ORDER_STATUS_LABEL[order.status]}
                        </p>
                        <p className="font-display text-lg font-semibold text-[#3E272B] tabular-nums">
                          {formatBaht(order.totalAmount)}
                        </p>
                      </div>
                      <p className="text-sm text-[#3E272B] leading-relaxed">{order.itemsSummary}</p>
                      <p className="text-xs text-[#6E5258]">
                        ผู้รับ: {order.customerName} ({order.phone}) ·{' '}
                        {order.paymentMethod === 'transfer' ? 'โอนผ่านพร้อมเพย์' : 'เก็บเงินปลายทาง'}
                      </p>
                    </li>
                  ))}
                </ul>
              )
            ) : reservations.length === 0 ? (
              <div className="py-12 text-center space-y-3">
                <div className="w-12 h-12 mx-auto rounded-full bg-[#FCEEF1] text-[#C93F67] flex items-center justify-center">
                  <CalendarCheck2 className="w-6 h-6" aria-hidden="true" />
                </div>
                <p className="font-display text-lg text-[#3E272B]">ยังไม่มีรายการจอง</p>
                <p className="text-sm text-[#6E5258]">
                  จองโต๊ะมื้ออร่อยหรือสั่งเค้กวันเกิดล่วงหน้าเพื่อเก็บคิวไว้ที่นี่ได้เลย
                </p>
                <button
                  type="button"
                  onClick={onGoReserve}
                  className="mt-2 px-5 h-10 rounded-full bg-[#C93F67] text-white text-sm font-medium hover:bg-[#AE3156] transition-colors cursor-pointer"
                >
                  ไปที่หน้าสั่งจอง
                </button>
              </div>
            ) : (
              <ul className="divide-y divide-[#F0DDE2]">
                {reservations.map((res) => (
                  <li
                    key={res.id}
                    className="py-5 first:pt-1 last:pb-1 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <p className="text-xs text-[#6E5258] tabular-nums">
                        {res.refCode} · {res.mode === 'table' ? 'จองโต๊ะที่ร้าน' : 'สั่งจองเค้กปอนด์'} ·{' '}
                        {RES_STATUS_LABEL[res.status]}
                      </p>
                      <p className="font-display text-base font-medium text-[#3E272B]">
                        {res.details}
                      </p>
                      <p className="text-sm text-[#6E5258] tabular-nums">
                        วันที่ {res.date} เวลา {res.time} น. · ชื่อผู้จอง {res.name}
                      </p>
                      {res.note && <p className="text-xs text-[#6E5258]">หมายเหตุ: {res.note}</p>}
                    </div>

                    {res.status === 'pending' && (
                      <button
                        type="button"
                        disabled={cancellingId === res.id}
                        onClick={() => handleCancelReservation(res.id)}
                        className="px-4 h-9 rounded-full border border-[#EED9DF] bg-white text-xs font-medium text-[#7E203C] hover:bg-[#FCEEF1] disabled:opacity-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        {cancellingId === res.id ? 'กำลังยกเลิก...' : 'ยกเลิกการจอง'}
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
