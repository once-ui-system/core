"use client";

import {
  ActionCard,
  Button,
  ChatMessage,
  ChatMessageList,
  Column,
  Heading,
  Input,
  SplitView,
  Tag,
  Text,
  useWorkspace,
  WorkspacePanel,
} from "@once-ui-system/core";
import { useState } from "react";

type Site = { kind: "site"; id: string; name: string; headline: string };

const SITES: Site[] = [
  { kind: "site", id: "fjell", name: "Fjell Bakery", headline: "Sourdough, baked at dawn" },
  { kind: "site", id: "halden", name: "Halden & Co", headline: "Furniture made to last" },
];

/** The workspace page's first example, live: cards in the chat open their site beside it. */
export function WorkspaceExample() {
  const workspace = useWorkspace<Site>();
  const [headlines, setHeadlines] = useState<Record<string, string>>(
    Object.fromEntries(SITES.map((s) => [s.id, s.headline])),
  );
  const [published, setPublished] = useState<Record<string, boolean>>({});

  const openSite = (site: Site) =>
    workspace.open({ key: `site:${site.id}`, title: site.name, data: site, editable: true });

  const status = (id: string) => (
    <Tag size="s" tone={published[id] ? "success" : "neutral"}>
      {published[id] ? "Published" : "Draft"}
    </Tag>
  );

  return (
    <Column fillWidth height="32rem">
      <SplitView
        fill
        defaultSplit={0.46}
        labels={{ left: "Chat", right: "Workspace" }}
        leftPanel={
          <Column fill padding="8">
            <ChatMessageList aria-label="Assistant" gap="12" fill>
              <ChatMessage from="self">Make a site for each of my two shops.</ChatMessage>
              {SITES.map((site) => (
                <Column key={site.id} fillWidth>
                  <ActionCard
                    icon="globe"
                    title={site.name}
                    meta={status(site.id)}
                    onPreview={() => openSite(site)}
                    footer={
                      <Button
                        size="s"
                        disabled={published[site.id]}
                        onClick={() => setPublished((p) => ({ ...p, [site.id]: true }))}
                      >
                        Publish
                      </Button>
                    }
                  >
                    Ready to edit. It isn't public until you publish it.
                  </ActionCard>
                </Column>
              ))}
            </ChatMessageList>
          </Column>
        }
        rightPanel={
          <Column fill padding="8">
            <WorkspacePanel
              fill
              radius="l"
              workspace={workspace}
              tabIcon={() => "globe"}
              meta={(tab) => status(tab.data.id)}
              empty={
                <Column fill center padding="24">
                  <Text onBackground="neutral-weak" align="center">
                    Press the eye on a card to open its site here.
                  </Text>
                </Column>
              }
            >
              {(tab, mode) =>
                mode === "edit" ? (
                  <Column fill padding="24" gap="12">
                    <Input
                      id={`headline-${tab.data.id}`}
                      label="Headline"
                      value={headlines[tab.data.id]}
                      onValueChange={(value) =>
                        setHeadlines((h) => ({ ...h, [tab.data.id]: value }))
                      }
                    />
                  </Column>
                ) : (
                  <Column fill center padding="32" gap="8" background="surface">
                    <Text textVariant="label-default-s" onBackground="brand-medium">
                      {tab.data.name}
                    </Text>
                    <Heading as="h3" textVariant="heading-strong-xl" align="center" wrap="balance">
                      {headlines[tab.data.id]}
                    </Heading>
                  </Column>
                )
              }
            </WorkspacePanel>
          </Column>
        }
      />
    </Column>
  );
}
