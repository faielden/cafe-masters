import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface IUIStore {
  isDarkTheme: boolean;
  setIsDarkTheme: () => void;
}

/** 테마. 값을 <html data-theme>에 반영하는 것은 app/layout.tsx와 Providers입니다 */
export const useUIStore = create<IUIStore>()(
  persist(
    set => ({
      isDarkTheme: false,

      setIsDarkTheme: () => set(state => ({ isDarkTheme: !state.isDarkTheme })),
    }),
    { name: 'UIStore' },
  ),
);
