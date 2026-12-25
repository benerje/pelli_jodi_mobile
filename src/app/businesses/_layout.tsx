import { Redirect, Stack } from 'expo-router';

export default function BusinessLayout() {
  return (
    <Stack screenOptions={{ headerShown: true, headerBackTitle: 'Back' }}>
      <Stack.Screen name="index" options={{ title: 'Businesses' }} />
      <Stack.Screen name="[businessId]" options={{ title: 'Business' }} />
    </Stack>
  );
}
