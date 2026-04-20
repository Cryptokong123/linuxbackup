"use client";

import { useEffect, useState } from 'react';
import { useStore } from '@/lib/store';

export default function StoreProvider({ children }: { children: React.ReactNode }) {
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    // Hydrate the store from localStorage
    useStore.persist.rehydrate();
    setIsHydrated(true);
  }, []);

  if (!isHydrated) {
    return null; // or a loading spinner
  }

  return <>{children}</>;
}
