import { AppHeader } from "@/components/app-header";
import { SettingsForm } from "@/components/settings-form";

export default function SettingsPage() {
  return (
    <main className="min-h-screen">
      <AppHeader />
      <div className="mx-auto max-w-2xl px-5 pb-24 sm:px-8">
        <h1 className="mt-4 font-display text-5xl leading-none font-bold tracking-[-0.01em]">
          Settings
        </h1>
        <p className="mt-2 max-w-[52ch] text-lg leading-relaxed text-ink-soft">
          Choose which model Darwin thinks with. Every one of them gets the
          whole book, every message.
        </p>
        <SettingsForm />
      </div>
    </main>
  );
}
