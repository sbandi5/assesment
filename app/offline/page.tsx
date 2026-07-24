export default function OfflinePage() {
  return (
    <main className="grid min-h-[70vh] place-items-center p-6 text-center">
      <div>
        <p className="text-muted-foreground text-sm font-medium">Offline</p>
        <h1 className="mt-2 text-2xl font-semibold">Connection unavailable</h1>
        <p className="text-muted-foreground mt-2 text-sm">
          Reconnect and retry when the network is available.
        </p>
      </div>
    </main>
  );
}
