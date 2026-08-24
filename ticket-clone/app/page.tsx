import CreateForm from "@/components/CreateForm";

export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-2xl flex-col items-center px-4 py-12">
      <div className="mb-8 text-center">
        <h1 className="text-3xl font-bold">Create your ticket</h1>
        <p className="mt-2 text-sm text-neutral-500">
          Paste a Ticketmaster event link to auto-fill the details, or enter them
          yourself.
        </p>
      </div>
      <CreateForm />
    </main>
  );
}
