import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { ReminderSettingsResponse } from '@cansy/shared-types';
import { authenticatedRequest } from '@/lib/authenticated-request';

export function useReminderSettings() {
  return useQuery({
    queryKey: ['reminder-settings'],
    queryFn: () => authenticatedRequest<ReminderSettingsResponse>('/settings/reminders'),
  });
}

export function useUpdateReminderSettings() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (defaultReminderDaysBefore: number) =>
      authenticatedRequest<ReminderSettingsResponse>('/settings/reminders', {
        method: 'PATCH',
        body: { defaultReminderDaysBefore },
      }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['reminder-settings'] });
    },
  });
}
