import { Component, ErrorInfo, ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('UI ErrorBoundary caught error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#FFFBF6] flex items-center justify-center p-6 text-center">
          <div className="max-w-md bg-white rounded-[24px] border border-[#EED9DF] p-8 space-y-4">
            <h1 className="font-display text-2xl font-medium text-[#3E272B]">
              เกิดข้อผิดพลาดชั่วคราว
            </h1>
            <p className="text-sm text-[#6E5258] leading-relaxed">
              ขออภัยค่ะ ระบบไม่สามารถแสดงผลหน้านี้ได้ในขณะนี้ กรุณาลองโหลดหน้าเว็บใหม่อีกครั้ง
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="h-11 px-6 rounded-full bg-[#C93F67] text-white text-sm font-medium hover:bg-[#AE3156] transition-colors cursor-pointer"
            >
              โหลดหน้าใหม่
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
