"use client";

import { Avatar, Button, Column, Line, Option, Text, User } from "@once-ui-system/core";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

interface Person {
  name: string;
  avatar: string | null;
  plan: string;
}

/** Up to two initials from a name, for an avatar without a picture. */
function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  return (
    (parts[0]?.[0] ?? "") + (parts.length > 1 ? (parts[parts.length - 1][0] ?? "") : "")
  ).toUpperCase();
}

/**
 * Who is signed in on once-ui.com, at the far right of the docs header, beside the CTA: an
 * avatar that opens a menu (name and plan, the dashboard, sign out), or a
 * quiet Sign in link. It makes plain whether feedback pins post as you or as
 * a guest. Sign in and out happen on once-ui.com, which sends you back to
 * this page.
 */
export function AccountMenu({ sessionUrl, site }: { sessionUrl?: string; site: string }) {
  const pathname = usePathname();
  const [person, setPerson] = useState<Person | null | undefined>(sessionUrl ? undefined : null);

  useEffect(() => {
    if (!sessionUrl) return;
    const controller = new AbortController();
    fetch(sessionUrl, { credentials: "include", signal: controller.signal })
      .then((response) => (response.ok ? response.json() : { user: null }))
      .then((data: { user?: Person | null }) => setPerson(data.user ?? null))
      .catch(() => {
        if (!controller.signal.aborted) setPerson(null);
      });
    return () => controller.abort();
  }, [sessionUrl]);

  // Until the session answers, nothing: a Sign in link that turns into an
  // avatar a moment later reads as a glitch.
  if (person === undefined) return null;

  const here = () =>
    typeof window === "undefined" ? site : `${window.location.origin}${pathname}`;

  if (person === null) {
    const back = `/api/docs-session/return?to=${encodeURIComponent(here())}`;
    return (
      <Button
        href={`${site}/auth?next=${encodeURIComponent(back)}`}
        variant="tertiary"
        size="s"
        weight="default"
        label="Sign in"
      />
    );
  }

  // Signing out is a form post to once-ui.com (only the docs may post it),
  // which signs out and comes back here.
  const signOut = () => {
    const form = document.createElement("form");
    form.method = "POST";
    form.action = `${site}/api/docs-session/signout`;
    const to = document.createElement("input");
    to.type = "hidden";
    to.name = "to";
    to.value = here();
    form.appendChild(to);
    document.body.appendChild(form);
    form.submit();
  };

  return (
    <User
      placement="bottom-end"
      minWidth={14}
      avatarProps={{
        size: "s",
        src: person.avatar ?? undefined,
        // The picture lives on once-ui.com's storage or a sign-in provider's
        // host, none of which the docs' image optimizer allows: load it as is.
        unoptimized: true,
        value: person.avatar ? undefined : initials(person.name),
        ...({ "aria-label": `Account: ${person.name}` } as object),
      }}
      dropdown={
        <Column fillWidth padding="4" gap="2">
          <Column paddingX="12" paddingTop="8" paddingBottom="8" gap="2">
            <Text variant="label-strong-s" onBackground="neutral-strong" truncate>
              {person.name}
            </Text>
            <Text variant="label-default-xs" onBackground="neutral-weak">
              {person.plan === "Free" ? "Signed in on once-ui.com" : `Once UI ${person.plan}`}
            </Text>
          </Column>
          <Line />
          <Option
            value="dashboard"
            href={`${site}/dashboard`}
            label="Once UI dashboard"
            prefix={<Avatar size="xs" icon="grid" />}
          />
          <Option
            value="signout"
            label="Sign out"
            prefix={<Avatar size="xs" icon="logout" />}
            onClick={signOut}
          />
        </Column>
      }
    />
  );
}
