import { RefreshCw } from "lucide-react";

import { Button } from "@/components/ui/button";

type MutationErrorProps = {
  message: string;
  onRetry?: () => void;
  isRetrying?: boolean;
};

export function MutationError({
  message,
  onRetry,
  isRetrying = false,
}: MutationErrorProps) {
  return (
    <div
      className="flex flex-col gap-2 rounded-lg border border-destructive/20 bg-destructive/5 px-3 py-2 sm:flex-row sm:items-center sm:justify-between"
      role="alert"
    >
      <p className="text-sm text-destructive">{message}</p>
      {onRetry ? (
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onRetry}
          disabled={isRetrying}
          className="shrink-0 self-start sm:self-auto"
        >
          <RefreshCw
            className={isRetrying ? "animate-spin" : undefined}
            data-icon="inline-start"
            aria-hidden="true"
          />
          {isRetrying ? "Retrying…" : "Retry"}
        </Button>
      ) : null}
    </div>
  );
}
