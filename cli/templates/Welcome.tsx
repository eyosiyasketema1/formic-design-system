/* Brief
   Reader:   the person who just ran the installer, in the browser it opened
   Question: did it work, and what do I do next?
   Action:   open the folder in their AI tool and ask for a screen, in their own words
   Size:     page
   Register: text
*/
/* The first page. The first screen you ask your AI tool for replaces it;
   nothing here is meant to stay. */
import Button from "../formic/components/Button";
import Panel from "../formic/components/Panel";
import { FormicMark } from "../formic/components/brand";
import { Icon } from "../formic/components/primitives";

const NEXT: { title: string; text: string }[] = [
  { title: "Open this folder in your AI tool", text: "Claude Code, Cursor, Copilot, Codex or any other. The Formic rules are already in the project." },
  { title: "Say what you want to build", text: "Use your own words. Your first screen replaces this page." },
];

export default function Welcome() {
  return (
    <main data-formic-welcome className="flex min-h-dvh flex-col items-center bg-canvas p-6 sm:p-8">
      <div className="flex w-full max-w-3xl flex-col gap-6 pt-4">
        <div className="w-full overflow-hidden rounded-card bg-surface shadow-card">
          <img src="https://formicai.dev/assets/live-bg-1280.webp" alt="" className="h-40 w-full object-cover" />
          <header className="flex items-center gap-4 p-5">
            <span className="flex size-12 shrink-0 items-center justify-center rounded-control bg-accent-tint text-accent"><FormicMark size={26} /></span>
            <div className="min-w-0">
              <h1 className="text-display font-semibold text-ink">Formic is working</h1>
              <p className="mt-0.5 text-body text-ink-2">Components, tokens, the rules for your AI tool and a check before every commit are in place.</p>
            </div>
          </header>
        </div>

        <Panel title="What to do next" padding="lg">
          <ol className="flex flex-col gap-5">
            {NEXT.map((step, i) => (
              <li key={step.title} className="flex items-start gap-3">
                <span aria-hidden className="flex size-7 shrink-0 items-center justify-center rounded-full bg-accent-tint text-caption font-semibold text-accent">{i + 1}</span>
                <div className="min-w-0">
                  <p className="text-body font-medium text-ink">{step.title}</p>
                  <p className="mt-0.5 text-body text-ink-2">{step.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </Panel>

        <div className="flex flex-wrap gap-3">
          <Button variant="accent" href="https://formicai.dev/customize" target="_blank" icon={<Icon name="sparkles" />}>Make it yours</Button>
          <Button variant="secondary" href="https://formicai.dev/preview.html" target="_blank" icon={<Icon name="external" />}>See the components</Button>
        </div>
      </div>
    </main>
  );
}
