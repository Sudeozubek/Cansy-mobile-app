import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { ConfirmImportSelection } from '@cansy/validation';
import {
  confirmImportJob,
  getImportJob,
  uploadImageImport,
  uploadPdfImport,
} from '@/lib/import-client';

export function useImportJob(jobId: string) {
  return useQuery({
    queryKey: ['import-job', jobId],
    queryFn: () => getImportJob(jobId),
    enabled: Boolean(jobId),
  });
}

export function useUploadPdfImport() {
  return useMutation({
    mutationFn: uploadPdfImport,
  });
}

export function useUploadImageImport() {
  return useMutation({
    mutationFn: uploadImageImport,
  });
}

export function useConfirmImport() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ jobId, selections }: { jobId: string; selections: ConfirmImportSelection[] }) =>
      confirmImportJob(jobId, selections),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['subscriptions'] });
      void queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    },
  });
}
