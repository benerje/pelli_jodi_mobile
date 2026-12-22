import { Check, Heart, HeartHandshake, Send } from 'lucide-react-native';

import type { InterestStatus } from '@/types/profile';

import { PJButton, type PJButtonVariant } from './PJButton';

export type PJInterestButtonProps = {
  status: InterestStatus;
  onPress: () => void;
  loading?: boolean;
  fullWidth?: boolean;
};

const CONFIG: Record<InterestStatus, { label: string; variant: PJButtonVariant; icon: typeof Heart; disabled: boolean }> = {
  none: { label: 'Send interest', variant: 'primary', icon: Heart, disabled: false },
  sent: { label: 'Interest sent', variant: 'outline', icon: Check, disabled: true },
  received: { label: 'Respond to interest', variant: 'secondary', icon: HeartHandshake, disabled: false },
  connected: { label: 'Connected', variant: 'secondary', icon: Send, disabled: true },
};

export function PJInterestButton({ status, onPress, loading, fullWidth = true }: PJInterestButtonProps) {
  const { label, variant, icon, disabled } = CONFIG[status];

  return (
    <PJButton
      label={label}
      variant={variant}
      icon={icon}
      onPress={onPress}
      loading={loading}
      disabled={disabled}
      fullWidth={fullWidth}
    />
  );
}
