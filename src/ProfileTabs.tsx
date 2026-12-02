import { useId, useState, type KeyboardEvent, type ReactNode } from 'react';

export function ProfileTabs({ panels }: {
  panels: { name: string; render: (goTo: (name: string) => void) => ReactNode }[];
}) {
  const tabs = panels.map(({ name }) => name);
  const prefix = useId();
  const tabId = (name: string) => prefix + '-' + name.toLowerCase();
  const [tab, setTab] = useState(tabs[0]);
  function goTo(next: string) {
    setTab(next);
    document.getElementById('tab-' + tabId(next))?.focus();
  }
  function onTabKey(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    let next: string;
    switch (event.key) {
      case 'ArrowRight': next = tabs[(index + 1) % tabs.length]; break;
      case 'ArrowLeft': next = tabs[(index + tabs.length - 1) % tabs.length]; break;
      case 'Home': next = tabs[0]; break;
      case 'End': next = tabs[tabs.length - 1]; break;
      default: return;
    }
    event.preventDefault();
    goTo(next);
  }

  return <>
    <div className="katz-tabs" role="tablist" aria-label="Restaurant profile">
      {panels.map(({ name }, index) => <button key={name} type="button" id={'tab-' + tabId(name)}
        role="tab" aria-selected={name === tab} aria-controls={'panel-' + tabId(name)} tabIndex={name === tab ? 0 : -1}
        onClick={() => setTab(name)} onKeyDown={(event) => onTabKey(event, index)}>{name}</button>)}
    </div>
    {panels.map(({ name, render }) => <div key={name} id={'panel-' + tabId(name)} role="tabpanel"
      aria-labelledby={'tab-' + tabId(name)} hidden={name !== tab} tabIndex={0}>{render(goTo)}</div>)}
  </>;
}
