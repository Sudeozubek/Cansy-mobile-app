interface ErrorRetryProps {
  message: string;
  onRetry: () => void;
}

export function ErrorRetry({ message, onRetry }: ErrorRetryProps) {
  return (
    <div className="card error-retry">
      <p className="error-text">{message}</p>
      <button type="button" className="btn btn-secondary" onClick={onRetry}>
        Tekrar dene
      </button>
    </div>
  );
}
