import { Redirect, Stack } from 'expo-router';

import { usePartnerStore } from '@/store/partnerStore';

export default function PartnerLayout() {
  const status = usePartnerStore((state) => state.status);

  if (status !== 'authenticated') {
    return <Redirect href="/partner/login" />;
  }

  return (
    <Stack
      screenOptions={{
        headerBackTitle: 'Back',
        headerStyle: { backgroundColor: undefined },
      }}>
      <Stack.Screen name="index" options={{ title: 'Partner Dashboard', headerShown: false }} />
      <Stack.Screen name="profiles" options={{ title: 'My Profiles' }} />
      <Stack.Screen name="profiles/new" options={{ title: 'Add Profile' }} />
      <Stack.Screen name="profiles/[id]" options={{ title: 'Edit Profile' }} />
      <Stack.Screen name="interests" options={{ title: 'Interests & Enquiries' }} />
      <Stack.Screen name="business" options={{ title: 'Business Profile' }} />
      <Stack.Screen name="subscription" options={{ title: 'Subscription & Plans' }} />
      <Stack.Screen name="settings" options={{ title: 'Partner Settings' }} />
    </Stack>
  );
}
