import { router } from 'expo-router';
import { SearchX } from 'lucide-react-native';

import { Screen } from '@/components/layout/Screen';
import { PJEmptyState } from '@/components/ui/PJEmptyState';

export default function NotFound() {
  return (
    <Screen centered>
      <PJEmptyState
        icon={SearchX}
        title="Page not found"
        description="The page you are looking for does not exist."
        actionLabel="Go home"
        onAction={() => router.replace('/')}
      />
    </Screen>
  );
}
