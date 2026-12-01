import { AlertCircle, RefreshCw } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/components/ui/alert";

type WorkspaceErrorStateProps = {
  message: string;
  onRetry: () => void;
  isRetrying?: boolean;
};

export function WorkspaceErrorState({
  message,
  onRetry,
  isRetrying = false,
}: WorkspaceErrorStateProps) {
  return (
    <Alert variant="destructive" className="items-start px-4 py-4">
      <AlertCircle aria-hidden="true" />
      <AlertTitle>Couldn&apos;t load tasks</AlertTitle>
      <AlertDescription className="mt-1">
        <p>{message}</p>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="mt-3"
          onClick={onRetry}
          disabled={isRetrying}
        >
          <RefreshCw
            className={isRetrying ? "animate-spin" : undefined}
            data-icon="inline-start"
            aria-hidden="true"
          />
          {isRetrying ? "Retrying…" : "Retry"}
        </Button>
      </AlertDescription>
    </Alert>
  );
}
