import { useState } from 'react';
import { usePomodoro } from '../hooks/usePomodoro';
import { Panel } from './ui/Panel';

export function PomodoroTimer({
  collapsed,
  onToggle,
}: {
  collapsed: boolean;
  onToggle: () => void;
}) {
  const pom = usePomodoro();
  const [settingsOpen, setSettingsOpen] = useState(false);

  return (
    <Panel title="Pomodoro" collapsed={collapsed} onToggle={onToggle} className="w-56">
      <div className="text-center">
        <p className="text-xs text-muted">{pom.label}</p>
        <p className="font-mono text-3xl font-semibold text-ink">{pom.formatted}</p>
        <p className="mt-1 text-lg" title="Completed this session">
          {'🍅'.repeat(Math.min(pom.completedPomodoros, 8))}
          {pom.completedPomodoros === 0 && (
            <span className="text-xs text-muted">No pomodoros yet</span>
          )}
        </p>
        <div className="mt-3 flex justify-center gap-2">
          {!pom.running ? (
            <button type="button" className="btn-primary text-sm" onClick={pom.start}>
              Start
            </button>
          ) : (
            <button type="button" className="btn-secondary text-sm" onClick={pom.pause}>
              Pause
            </button>
          )}
          <button type="button" className="btn-ghost text-sm" onClick={pom.reset}>
            Reset
          </button>
          <button
            type="button"
            className="btn-ghost text-sm"
            onClick={() => setSettingsOpen((o) => !o)}
          >
            ⚙
          </button>
        </div>
        {settingsOpen && (
          <div className="mt-3 space-y-2 rounded-lg border border-border p-2 text-left text-xs">
            <label className="block">
              Focus (min)
              <input
                type="number"
                min={1}
                max={90}
                className="input-field mt-1 w-full"
                value={pom.settings.focusMinutes}
                onChange={(e) =>
                  pom.updateSettings({ focusMinutes: Number(e.target.value) })
                }
              />
            </label>
            <label className="block">
              Break (min)
              <input
                type="number"
                min={1}
                max={30}
                className="input-field mt-1 w-full"
                value={pom.settings.breakMinutes}
                onChange={(e) =>
                  pom.updateSettings({ breakMinutes: Number(e.target.value) })
                }
              />
            </label>
            <label className="block">
              Long break (min)
              <input
                type="number"
                min={1}
                max={45}
                className="input-field mt-1 w-full"
                value={pom.settings.longBreakMinutes}
                onChange={(e) =>
                  pom.updateSettings({ longBreakMinutes: Number(e.target.value) })
                }
              />
            </label>
          </div>
        )}
      </div>
    </Panel>
  );
}
