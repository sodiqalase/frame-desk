// ScenarioControls — dev-only topnav popover for toggling mock scenario flags.
// Only rendered when import.meta.env.DEV — never shipped to production.
//
// How it works:
//   • Flags are stored in a module-level Set in graphql-mocks.ts.
//   • The mock handler reads flags synchronously on each operation.
//   • For QUERY flags: toggling calls client.refetchQueries({ include: 'active' })
//     so Apollo discards stale cache and re-runs live queries immediately.
//   • For MUTATION flags: no refetch needed — the flag is read the next time
//     the user triggers Publish / Unpublish / Save.

import { useState } from 'react';
import { useApolloClient } from '@apollo/client/react';
import { Button, Dialog, DialogTrigger, Popover } from 'react-aria-components';
import { FlaskConical, Zap, MousePointer } from 'lucide-react';

import {
  scenarioFlag,
  setScenarioFlag,
  clearScenarioFlag,
  hasScenarioFlag,
  clearAllFlags,
} from '@/modules/content/shared/graphql-mocks';
import type { ScenarioFlag } from '@/modules/content/shared/graphql-mocks';
import { cn } from '@/shared/lib/cn';

// ─── Scenario definitions ─────────────────────────────────────────────────────

type TriggerKind = 'query' | 'action';

interface ScenarioDef {
  flag: ScenarioFlag;
  label: string;
  description: string;
  badge: string;
  /** 'query' — refetches active queries immediately on toggle.
   *  'action' — takes effect the next time the user triggers a mutation. */
  trigger: TriggerKind;
}

const scenarios: ScenarioDef[] = [
  {
    flag: scenarioFlag.WorkspaceAlphaDelay,
    label: 'Scenario A',
    description:
      'Delays workspace-alpha content by 3 s. Switch to Beta immediately — alpha content must never leak into the Beta view.',
    badge: 'A',
    trigger: 'query',
  },
  {
    flag: scenarioFlag.PublishPermissionDenied,
    label: 'Scenario B',
    description:
      'Next Publish returns PERMISSION_DENIED. Open any item as Owner and click Publish to see the permission-revoked banner.',
    badge: 'B',
    trigger: 'action',
  },
  {
    flag: scenarioFlag.PublishTimeout,
    label: 'Scenario C',
    description:
      'Next Publish never resolves. Click Publish — the UNCERTAIN banner appears after 8 s without changing the status badge.',
    badge: 'C',
    trigger: 'action',
  },
  {
    flag: scenarioFlag.PublishNotReady,
    label: 'Scenario D',
    description:
      'Next Publish returns CONTENT_NOT_READY. Open alpha-7 / beta-7 (Processing) to see the UI guard. Toggle to bypass and get the server error.',
    badge: 'D',
    trigger: 'action',
  },
  {
    flag: scenarioFlag.ActionForbidden,
    label: 'Scenario E',
    description:
      'Demonstrates stale-cache auth mismatch. The Publish button stays visible (cached permissions), but the backend rejects with FORBIDDEN. The frontend then refetches permissions and the button disappears.',
    badge: 'E',
    trigger: 'action',
  },
];

// ─── Trigger kind badge ───────────────────────────────────────────────────────

const TriggerBadge = ({ kind }: { kind: TriggerKind }) =>
  kind === 'query' ? (
    <span
      title="Takes effect immediately — active queries refetch"
      className="flex items-center gap-0.5 rounded bg-primary/10 px-1.5 py-0.5 text-2xs font-medium text-primary"
    >
      <Zap className="size-2.5" aria-hidden="true" />
      instant
    </span>
  ) : (
    <span
      title="Takes effect on next Publish / Unpublish / Save action"
      className="flex items-center gap-0.5 rounded bg-muted/20 px-1.5 py-0.5 text-2xs font-medium text-muted"
    >
      <MousePointer className="size-2.5" aria-hidden="true" />
      on action
    </span>
  );

// ─── Individual toggle row ────────────────────────────────────────────────────

interface ToggleProps extends ScenarioDef {
  isActive: boolean;
  onToggle: (flag: ScenarioFlag, next: boolean) => void;
}

const ScenarioToggle = ({
  flag,
  label,
  description,
  badge,
  trigger,
  isActive,
  onToggle,
}: ToggleProps) => (
  <div className="flex items-start gap-2">
    <button
      role="switch"
      aria-checked={isActive}
      aria-label={`Toggle ${label}`}
      onClick={() => onToggle(flag, !isActive)}
      className={cn(
        'mt-0.5 flex size-5 shrink-0 items-center justify-center rounded text-2xs font-bold text-white transition-colors',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary',
        isActive ? 'bg-primary' : 'bg-muted/30 text-muted',
      )}
    >
      {badge}
    </button>

    <div className="min-w-0 flex-1">
      <div className="flex items-center gap-1.5">
        <p className={cn('text-xs font-semibold leading-tight', isActive ? 'text-primary' : 'text-heading')}>
          {label}
        </p>
        <TriggerBadge kind={trigger} />
      </div>
      <p className="mt-0.5 text-2xs leading-snug text-muted">{description}</p>
    </div>
  </div>
);

// ─── ScenarioControls ─────────────────────────────────────────────────────────

export const ScenarioControls = () => {
  // Hooks must be called unconditionally — early return after.
  const client = useApolloClient();

  const [activeFlags, setActiveFlags] = useState<Set<ScenarioFlag>>(() => {
    if (!import.meta.env.DEV) return new Set<ScenarioFlag>();
    const initial = new Set<ScenarioFlag>();
    for (const s of scenarios) {
      if (hasScenarioFlag(s.flag)) initial.add(s.flag);
    }
    return initial;
  });

  if (!import.meta.env.DEV) return null;

  const handleToggle = (flag: ScenarioFlag, next: boolean) => {
    if (next) {
      setScenarioFlag(flag);
      setActiveFlags((prev) => new Set([...prev, flag]));
    } else {
      clearScenarioFlag(flag);
      setActiveFlags((prev) => {
        const copy = new Set(prev);
        copy.delete(flag);
        return copy;
      });
    }

    const def = scenarios.find((s) => s.flag === flag);
    if (def?.trigger === 'query') {
      void client.clearStore().then(() => client.refetchQueries({ include: 'active' }));
    }
  };

  const handleClearAll = () => {
    clearAllFlags();
    setActiveFlags(new Set());
    void client.clearStore().then(() => client.refetchQueries({ include: 'active' }));
  };

  const activeCount = activeFlags.size;

  return (
    <DialogTrigger>
      {/* Topnav trigger button */}
      <Button
        aria-label={
          activeCount > 0
            ? `Scenario controls — ${activeCount} active`
            : 'Scenario controls'
        }
        className={cn(
          'relative flex size-8 items-center justify-center rounded-md outline-none',
          'text-muted hover:bg-surface-inset hover:text-body',
          'focus-visible:ring-2 focus-visible:ring-primary',
          'pressed:bg-surface-inset',
        )}
      >
        <FlaskConical className="size-4" aria-hidden="true" />
        {/* Active indicator dot */}
        {activeCount > 0 && (
          <span
            aria-hidden="true"
            className="absolute right-1 top-1 size-1.5 rounded-full bg-primary"
          />
        )}
      </Button>

      {/* Popover panel */}
      <Popover
        placement="bottom end"
        offset={8}
        className={cn(
          'w-80 overflow-hidden rounded-xl border border-border bg-surface shadow-xl outline-none',
          'data-[entering]:animate-in data-[entering]:fade-in-0 data-[entering]:zoom-in-95',
          'data-[exiting]:animate-out data-[exiting]:fade-out-0 data-[exiting]:zoom-out-95',
        )}
      >
        <Dialog
          aria-label="Scenario controls"
          className="outline-none"
        >
          {/* Header */}
          <div className="flex items-center gap-2 border-b border-border px-3 py-2.5">
            <FlaskConical className="size-4 shrink-0 text-primary" aria-hidden="true" />
            <span className="flex-1 text-xs font-semibold text-heading">
              Scenario Controls
            </span>
            {activeCount > 0 && (
              <span className="rounded-full bg-primary px-1.5 py-0.5 text-2xs font-bold text-white">
                {activeCount} active
              </span>
            )}
          </div>

          {/* Scenarios list */}
          <div className="space-y-3 px-3 pb-3 pt-2.5">
            {scenarios.map((s) => (
              <ScenarioToggle
                key={s.flag}
                {...s}
                isActive={activeFlags.has(s.flag)}
                onToggle={handleToggle}
              />
            ))}

            {activeCount > 0 && (
              <button
                onClick={handleClearAll}
                className="mt-1 w-full rounded-md border border-border py-1.5 text-xs font-medium text-muted hover:bg-surface-inset focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                Clear all flags
              </button>
            )}
          </div>
        </Dialog>
      </Popover>
    </DialogTrigger>
  );
};
