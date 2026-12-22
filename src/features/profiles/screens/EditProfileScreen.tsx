import { zodResolver } from '@hookform/resolvers/zod';
import { router } from 'expo-router';
import { CircleAlert, Save, UserRound } from 'lucide-react-native';
import { useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { StyleSheet, View } from 'react-native';

import { FormTextInput } from '@/components/forms/FormTextInput';
import { Screen } from '@/components/layout/Screen';
import { PJButton } from '@/components/ui/PJButton';
import { PJEmptyState } from '@/components/ui/PJEmptyState';
import { PJLoadingIndicator } from '@/components/ui/PJLoadingIndicator';
import { PJText } from '@/components/ui/PJText';
import { useMyProfile, useUpdateMyProfile } from '@/services/queries';
import { spacing } from '@/theme';
import type { MyProfile } from '@/types/account';

import { editProfileSchema, type EditProfileFormValues } from '../schemas';

const EMPTY_FORM: EditProfileFormValues = {
  fullName: '',
  dateOfBirth: '',
  gender: '',
  height: '',
  location: '',
  education: '',
  occupation: '',
  about: '',
  motherTongue: '',
  religion: '',
  community: '',
  maritalStatus: '',
  annualIncome: '',
};

function profileToFormValues(profile: MyProfile): EditProfileFormValues {
  return {
    fullName: profile.fullName,
    dateOfBirth: profile.dateOfBirth,
    gender: profile.gender,
    height: profile.height,
    location: profile.location,
    education: profile.education,
    occupation: profile.occupation,
    about: profile.about,
    motherTongue: profile.motherTongue,
    religion: profile.religion,
    community: profile.community,
    maritalStatus: profile.maritalStatus,
    annualIncome: profile.annualIncome,
  };
}

export function EditProfileScreen() {
  const { data: myProfile, error, isError, isLoading, refetch } = useMyProfile();
  const updateProfile = useUpdateMyProfile();
  const [saved, setSaved] = useState(false);
  const successTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const { control, handleSubmit, reset } = useForm<EditProfileFormValues>({
    resolver: zodResolver(editProfileSchema),
    defaultValues: EMPTY_FORM,
  });

  useEffect(() => {
    if (myProfile) {
      reset(profileToFormValues(myProfile));
    }
  }, [myProfile, reset]);

  useEffect(
    () => () => {
      if (successTimer.current) {
        clearTimeout(successTimer.current);
      }
    },
    []
  );

  if (isLoading) {
    return (
      <Screen>
        <PJLoadingIndicator message="Loading your profile details" />
      </Screen>
    );
  }

  if (isError) {
    return (
      <Screen>
        <PJEmptyState
          icon={CircleAlert}
          tone="error"
          title="We couldn't load your details"
          description={error?.message ?? 'Please try again.'}
          actionLabel="Retry"
          onAction={() => void refetch()}
        />
      </Screen>
    );
  }

  if (!myProfile) {
    return (
      <Screen>
        <PJEmptyState
          icon={UserRound}
          title="No profile to edit"
          description="Profile details are not available in this preview."
          actionLabel="Retry"
          onAction={() => void refetch()}
        />
      </Screen>
    );
  }

  const saveProfile = (formValues: EditProfileFormValues) => {
    setSaved(false);
    if (successTimer.current) {
      clearTimeout(successTimer.current);
    }

    updateProfile.mutate(formValues, {
      onSuccess: () => {
        setSaved(true);
        successTimer.current = setTimeout(() => router.back(), 800);
      },
    });
  };

  const onSubmit = () => {
    void handleSubmit(saveProfile)();
  };

  return (
    <Screen scroll contentStyle={styles.content}>
      <View style={styles.intro}>
        <PJText variant="h2">Your details</PJText>
        <PJText variant="body" tone="secondary">
          Keep your information accurate so matches can get to know you.
        </PJText>
      </View>

      <FormTextInput control={control} name="fullName" label="Full name" autoCapitalize="words" maxLength={60} />
      <FormTextInput
        control={control}
        name="dateOfBirth"
        label="Date of birth"
        placeholder="YYYY-MM-DD"
        helperText="Enter your date of birth as YYYY-MM-DD."
        autoCapitalize="none"
        maxLength={10}
      />
      <FormTextInput control={control} name="gender" label="Gender" autoCapitalize="words" maxLength={30} />
      <FormTextInput control={control} name="location" label="Location" autoCapitalize="words" maxLength={100} />
      <FormTextInput control={control} name="education" label="Education" maxLength={120} />
      <FormTextInput control={control} name="occupation" label="Occupation" maxLength={120} />
      <FormTextInput
        control={control}
        name="about"
        label="About"
        placeholder="Share a little about yourself and what you value"
        multiline
        numberOfLines={5}
        maxLength={600}
        style={styles.aboutInput}
      />
      <FormTextInput control={control} name="motherTongue" label="Mother tongue" maxLength={60} />
      <FormTextInput control={control} name="religion" label="Religion" maxLength={60} />
      <FormTextInput control={control} name="community" label="Community" maxLength={80} />
      <FormTextInput control={control} name="annualIncome" label="Annual income" maxLength={60} />
      <FormTextInput control={control} name="height" label="Height" placeholder={`5'11\"`} maxLength={30} />
      <FormTextInput control={control} name="maritalStatus" label="Marital status" maxLength={60} />

      <PJText variant="caption" tone="secondary">
        Preview build: changes are saved locally on this device and are not sent to a PelliJodi account.
      </PJText>

      {updateProfile.error ? (
        <PJText variant="body" tone="error" accessibilityLiveRegion="polite">
          {updateProfile.error.message}
        </PJText>
      ) : null}
      {saved ? (
        <PJText variant="body" tone="success" accessibilityLiveRegion="polite">
          Profile saved locally. Returning to your profile…
        </PJText>
      ) : null}

      <PJButton
        label={saved ? 'Saved' : 'Save changes'}
        icon={Save}
        fullWidth
        loading={updateProfile.isPending}
        disabled={saved}
        onPress={onSubmit}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: spacing.md,
  },
  intro: {
    gap: spacing.xxs,
    marginBottom: spacing.xs,
  },
  aboutInput: {
    minHeight: spacing.huge * 3,
    paddingVertical: spacing.sm,
    textAlignVertical: 'top',
  },
});
