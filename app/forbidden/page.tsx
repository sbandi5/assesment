import Link from "next/link";

export default function ForbiddenPage() {
  return (
    <main className="grid min-h-[70vh] place-items-center p-6 text-center">
      <div>
        <p className="text-muted-foreground text-sm font-medium">403</p>
        <h1 className="mt-2 text-2xl font-semibold">Access denied</h1>
        <p className="text-muted-foreground mt-2 text-sm">
          Your placeholder session does not permit this action.
        </p>
        <Link href="/dashboard" className="text-primary mt-4 inline-block text-sm font-medium">
          Return to dashboard
        </Link>
      </div>
    </main>
  );
}
