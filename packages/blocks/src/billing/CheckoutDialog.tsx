"use client";

import { Button, Column, Dialog, Feedback, Icon, Row, Skeleton, Text } from "@once-ui-system/core";
import type { ReactNode } from "react";
import { useBillingLabels } from "./shared.js";

export type CheckoutDialogStatus = "loading" | "ready" | "complete" | "error";

export interface CheckoutDialogProps {
  open: boolean;
  onClose: () => void;
  /** What is being bought: "Pro, yearly". Default: the `checkout.title` label. */
  title?: ReactNode;
  /** A line or two under the title, such as the price. */
  summary?: ReactNode;
  status: CheckoutDialogStatus;
  /** Shown with `status="error"`. */
  error?: ReactNode;
  onRetry?: () => void;
  /** Shown with `status="complete"`. Default: the `checkout.completeBody` label. */
  completeMessage?: ReactNode;
  /** The payment form: Stack's `CheckoutEmbed`, mounted from the session's client secret. */
  children?: ReactNode;
}

/**
 * The Once UI frame around a purchase. The form inside is Stripe's embedded
 * Checkout, passed as `children`, so the card fields, wallets and 3-D Secure
 * stay Stripe's; this dialog draws what is being bought, the wait while the
 * session opens, and the result. `BillingProvider` opens it for every block.
 */
export function CheckoutDialog({
  open,
  onClose,
  title,
  summary,
  status,
  error,
  onRetry,
  completeMessage,
  children,
}: CheckoutDialogProps) {
  const labels = useBillingLabels();
  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={title ?? labels.checkout.title}
      closeLabel={labels.common.close}
      maxWidth="40rem"
      footer={
        status === "complete" ? (
          <Row fillWidth horizontal="end">
            <Button type="button" onClick={onClose}>
              {labels.common.done}
            </Button>
          </Row>
        ) : (
          <Row fillWidth gap="8" vertical="center">
            <Icon name="lock" size="xs" onBackground="neutral-weak" />
            <Text textVariant="body-default-s" onBackground="neutral-weak">
              {labels.checkout.secure}
            </Text>
          </Row>
        )
      }
    >
      <Column fillWidth gap="16">
        {summary && status !== "complete" && (
          <Column textVariant="body-default-m" onBackground="neutral-medium">
            {summary}
          </Column>
        )}
        {status === "loading" && (
          <Column fillWidth gap="12" aria-busy="true" aria-label={labels.common.loading}>
            <Skeleton shape="block" height="48" />
            <Skeleton shape="block" height="48" />
            <Skeleton shape="block" height="104" />
          </Column>
        )}
        {status === "ready" && (
          <Column fillWidth minHeight="24rem" data-billing-checkout>
            {children}
          </Column>
        )}
        {status === "error" && (
          <Feedback
            tone="danger"
            title={labels.common.failed}
            description={error ? String(error) : undefined}
          >
            {onRetry && (
              <Row paddingTop="8">
                <Button type="button" size="s" variant="secondary" onClick={onRetry}>
                  {labels.common.retry}
                </Button>
              </Row>
            )}
          </Feedback>
        )}
        {status === "complete" && (
          <Column fillWidth horizontal="center" paddingY="32" gap="12" role="status">
            <Icon name="checkCircle" box tone="success" size="l" />
            <Text as="p" textVariant="heading-strong-m" align="center">
              {labels.checkout.complete}
            </Text>
            <Text as="p" textVariant="body-default-m" onBackground="neutral-weak" align="center">
              {completeMessage ?? labels.checkout.completeBody}
            </Text>
          </Column>
        )}
      </Column>
    </Dialog>
  );
}
