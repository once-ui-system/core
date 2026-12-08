"use client";

import {
  Button,
  Checkbox,
  Column,
  Field,
  Form,
  FormErrorSummary,
  IconButton,
  Input,
  Row,
  SubmitButton,
  Text,
  useForm,
} from "@once-ui-system/core";
import { useState } from "react";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type Invite = {
  workspace: string;
  members: { email: string }[];
  terms: boolean;
};

/** useForm with a plain validate function, an array of rows and a summary. */
export function UseFormExample() {
  const [sent, setSent] = useState<string | null>(null);
  const form = useForm<Invite>({
    initialValues: { workspace: "", members: [{ email: "" }], terms: false },
    validate: (values) => {
      const errors: Record<string, string> = {};
      if (!values.workspace.trim()) errors.workspace = "Name the workspace";
      values.members.forEach((member, index) => {
        if (!EMAIL.test(member.email)) errors[`members.${index}.email`] = "Enter a valid email";
      });
      if (!values.terms) errors.terms = "Accept the terms";
      return errors;
    },
    onSubmit: async (values) => {
      await new Promise((resolve) => setTimeout(resolve, 800));
      setSent(`Invited ${values.members.length} to ${values.workspace}`);
      form.reset();
    },
  });
  const members = form.array("members");

  return (
    <Column maxWidth="32rem" gap="16">
      <Form as="form" onSubmit={form.handleSubmit} density="spacious">
        <FormErrorSummary errors={form.summary} />
        <Field label="Workspace" {...form.field("workspace")}>
          <Input {...form.control("workspace")} placeholder="Halden & Co" />
        </Field>
        {members.items.map((row) => (
          <Field
            key={row.key}
            label={`Member ${row.index + 1}`}
            {...form.field(`members.${row.index}.email`)}
          >
            <Input
              {...form.control(`members.${row.index}.email`)}
              placeholder="name@example.com"
              suffix={
                members.items.length > 1 ? (
                  <IconButton
                    size="s"
                    variant="tertiary"
                    icon="close"
                    tooltip="Remove"
                    aria-label={`Remove member ${row.index + 1}`}
                    onClick={() => members.remove(row.index)}
                  />
                ) : undefined
              }
            />
          </Field>
        ))}
        <Row>
          <Button
            variant="secondary"
            size="s"
            prefixIcon="plus"
            onClick={() => members.append({ email: "" })}
          >
            Add member
          </Button>
        </Row>
        <Field {...form.field("terms")}>
          <Checkbox label="I accept the terms" {...form.checkbox("terms")} />
        </Field>
        <Row gap="12" vertical="center">
          <SubmitButton>Send invites</SubmitButton>
          <Button variant="tertiary" disabled={!form.isDirty} onClick={() => form.reset()}>
            Reset
          </Button>
        </Row>
      </Form>
      {sent && (
        <Text textVariant="body-default-s" onBackground="success-weak">
          {sent}
        </Text>
      )}
    </Column>
  );
}
