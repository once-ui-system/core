import { Column, WorkspaceSwitcher, type WorkspaceSwitcherItem } from "../src";

export const VENUES: WorkspaceSwitcherItem[] = [
  { value: "morning-coffee", label: "Morning Coffee", description: "Owner", group: "venues" },
  { value: "fjell", label: "Fjell Vans", description: "Admin", group: "venues" },
  {
    value: "ember",
    label: "Ember Kitchen & Bar on the Riverside",
    description: "Staff",
    group: "venues",
  },
  { value: "halden", label: "Halden & Co", description: "Client", group: "clients" },
  { value: "personal", label: "Personal", description: "Just you" },
];

/** The workspace switcher with its sheet open, as a venue owner sees it. */
export function Workspaces() {
  return (
    <Column fill background="page" padding="16">
      <WorkspaceSwitcher
        items={VENUES}
        defaultValue="morning-coffee"
        groups={[
          { id: "venues", label: "Venues" },
          { id: "clients", label: "Clients" },
        ]}
        defaultOpen
        onCreate={() => {}}
      />
    </Column>
  );
}
