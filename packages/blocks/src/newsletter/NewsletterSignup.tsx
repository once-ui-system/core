"use client";

import { Button, Column, Heading, Icon, Input, Row, Text } from "@once-ui-system/core";
import type React from "react";
import { useState } from "react";
import { type NewsletterLabels, resolveNewsletterLabels } from "./labels.js";

export interface NewsletterSignupProps
  extends Omit<React.ComponentProps<typeof Column>, "action" | "title"> {
  /**
   * Subscribes the address. Throw (an `Error` whose message people may read)
   * to show it under the field; resolve to show `labels.thanks`. The block
   * keeps its own pending, done and error state.
   */
  onSubscribe?: (email: string) => void | Promise<void>;
  /**
   * A form action instead (a server action or a URL): the form posts `email`
   * and, with `honeypot`, the trap field. Pair it with `useActionState` and
   * pass `pending`, `done` and `error` back.
   */
  action?: string | ((formData: FormData) => void | Promise<void>);
  /** Overrides the block's own state, for `action`. */
  pending?: boolean;
  done?: boolean;
  error?: React.ReactNode;
  /**
   * A field people never see and bots fill in. `true` names it `website`; a
   * string names it. With `onSubscribe`, a filled trap looks like success and
   * calls nothing; with `action`, the server checks it. On by default.
   */
  honeypot?: boolean | string;
  /** `card` (default): heading, line and field on a surface, for a landing page. `plain`: the field alone. */
  variant?: "card" | "plain";
  labels?: Partial<NewsletterLabels>;
}

/** An email field with a Subscribe button, for a landing page's newsletter box. */
export function NewsletterSignup({
  onSubscribe,
  action,
  pending: pendingProp,
  done: doneProp,
  error: errorProp,
  honeypot = true,
  variant = "card",
  labels: labelsProp,
  ...rest
}: NewsletterSignupProps) {
  const labels = resolveNewsletterLabels(labelsProp);
  const [email, setEmail] = useState("");
  const [trap, setTrap] = useState("");
  const [state, setState] = useState<{ pending?: boolean; done?: boolean; error?: string }>({});
  const pending = pendingProp ?? state.pending ?? false;
  const done = doneProp ?? state.done ?? false;
  const error = errorProp ?? state.error;
  const trapName = honeypot === true ? "website" : honeypot || undefined;

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    if (action || !onSubscribe) return;
    event.preventDefault();
    if (pending) return;
    if (trap) {
      setState({ done: true });
      return;
    }
    setState({ pending: true });
    try {
      await onSubscribe(email.trim());
      setState({ done: true });
    } catch (cause) {
      const message = cause instanceof Error && cause.message ? cause.message : labels.failed;
      setState({ error: message });
    }
  };

  const body = done ? (
    <Row
      as="output"
      maxWidth={448}
      gap="12"
      vertical="start"
      radius="l"
      paddingX="20"
      paddingY="16"
      border="brand-alpha-medium"
      background="brand-alpha-weak"
    >
      <Icon name="check" size="s" onBackground="brand-strong" />
      <Text textVariant="body-default-m" onBackground="brand-strong" align="start">
        {labels.thanks}
      </Text>
    </Row>
  ) : (
    <Column maxWidth={448}>
      <form action={action} onSubmit={submit}>
        <Column gap="12">
          {trapName && (
            // A trap for bots, never shown to people or read by screen readers.
            <input
              type="text"
              name={trapName}
              tabIndex={-1}
              autoComplete="off"
              aria-hidden
              hidden
              value={trap}
              onChange={(event) => setTrap(event.target.value)}
            />
          )}
          <Row gap="8" vertical="start" s={{ direction: "column" }}>
            <Input
              id="newsletter-email"
              name="email"
              type="email"
              autoComplete="email"
              inputMode="email"
              size="s"
              label={labels.email}
              required
              value={email}
              onValueChange={(value) => setEmail(value)}
              prefix={<Icon name="mail" size="s" onBackground="neutral-weak" />}
              error={Boolean(error)}
              errorMessage={error}
            />
            <Button type="submit" size="l" loading={pending} label={labels.subscribe} />
          </Row>
        </Column>
      </form>
    </Column>
  );

  if (variant === "plain") {
    return (
      <Column fillWidth {...rest}>
        {body}
      </Column>
    );
  }

  return (
    <Column
      maxWidth="m"
      gap="20"
      padding="40"
      radius="l"
      horizontal="center"
      align="center"
      background="surface"
      border="neutral-alpha-medium"
      s={{ padding: "24" }}
      {...rest}
    >
      <Column gap="8" horizontal="center">
        <Heading as="h2" textVariant="heading-strong-l" wrap="balance">
          {labels.title}
        </Heading>
        <Text textVariant="body-default-m" onBackground="neutral-weak" wrap="balance">
          {labels.description}
        </Text>
      </Column>
      {body}
    </Column>
  );
}
