export function FormStatus({ state }: { state: { error?: string; ok?: boolean; message?: string } }) {
  if (state.error)
    return (
      <p role="alert" className="text-sm text-danger">
        {state.error}
      </p>
    );
  if (state.ok && state.message) return <p className="text-sm text-ok">{state.message}</p>;
  return null;
}
