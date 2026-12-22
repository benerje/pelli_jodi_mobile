import { Redirect } from 'expo-router';
import { useCallback, useState } from 'react';

import { SplashScreen } from '@/features/auth/screens/SplashScreen';
import { useSessionStore } from '@/store/sessionStore';

export default function Index() {
  const status = useSessionStore((state) => state.status);
  const [ready, setReady] = useState(false);
  const handleReady = useCallback(() => setReady(true), []);

  if (!ready) {
    return <SplashScreen onReady={handleReady} />;
  }

  return <Redirect href={status === 'preview' ? '/(tabs)' : '/welcome'} />;
}
