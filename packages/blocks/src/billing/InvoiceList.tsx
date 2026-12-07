"use client";

import { Button, Column, Row, Tag, Text, type Tone } from "@once-ui-system/core";
import {
  BillingPanel,
  LoadError,
  RowsSkeleton,
  useBilling,
  useBillingLabels,
  useRecord,
} from "./shared.js";
import type { Invoice, InvoiceStatus } from "./types.js";

export interface InvoiceListProps {
  /** Show at most this many, newest first. */
  limit?: number;
  /**
   * The note by the title saying who issues the invoices. On by default:
   * under Managed Payments receipts and invoices come from Link.
   */
  sellerInfo?: boolean;
}

const STATUS_TONE: Record<InvoiceStatus, Tone> = {
  draft: "neutral",
  open: "warning",
  paid: "success",
  void: "neutral",
  uncollectible: "danger",
};

/**
 * Invoices with their date, amount and status, and a link to each, read
 * through the provider's `listInvoices`. Sits inside `BillingProvider`;
 * renders nothing when the adapter cannot list invoices.
 */
export function InvoiceList({ limit, sellerInfo = true }: InvoiceListProps) {
  const labels = useBillingLabels();
  const { adapter } = useBilling();
  const list = adapter.listInvoices;
  const record = useRecord<Invoice[]>(list ? () => list() : null);
  if (!list) return null;

  const info = sellerInfo ? labels.invoices.sellerInfo : undefined;

  const invoices = record.data
    ? [...record.data].sort((a, b) => b.date.localeCompare(a.date)).slice(0, limit)
    : null;

  return (
    <BillingPanel title={labels.invoices.title} info={info}>
      {record.error ? (
        <LoadError error={record.error} onRetry={() => void record.reload()} />
      ) : !invoices ? (
        <RowsSkeleton rows={3} />
      ) : invoices.length === 0 ? (
        <Text textVariant="body-default-s" onBackground="neutral-weak">
          {labels.invoices.empty}
        </Text>
      ) : (
        <Column as="ul" fillWidth>
          {invoices.map((invoice, index) => (
            <Row
              as="li"
              key={invoice.id}
              fillWidth
              gap="16"
              paddingY="12"
              vertical="center"
              borderTop={index > 0 ? "neutral-alpha-weak" : undefined}
              s={{ direction: "column", vertical: "start", gap: "8" }}
            >
              <Column flex={1} gap="2" minWidth={0}>
                <Text textVariant="label-default-m" truncate>
                  {invoice.description || invoice.number || invoice.id}
                </Text>
                <Text textVariant="body-default-s" onBackground="neutral-weak">
                  {labels.formatDate(invoice.date)}
                  {invoice.number && invoice.description ? ` · ${invoice.number}` : ""}
                </Text>
              </Column>
              <Row gap="12" vertical="center">
                <Text textVariant="label-default-m">
                  {labels.formatMoney(invoice.amount, invoice.currency)}
                </Text>
                <Tag
                  size="s"
                  tone={STATUS_TONE[invoice.status]}
                  label={labels.invoices.status[invoice.status]}
                />
                {invoice.url && (
                  <Button
                    size="s"
                    variant="secondary"
                    href={invoice.url}
                    suffixIcon="externalLink"
                    aria-label={`${labels.invoices.view}: ${invoice.number ?? labels.formatDate(invoice.date)}`}
                  >
                    {labels.invoices.view}
                  </Button>
                )}
                {invoice.pdfUrl && (
                  <Button
                    size="s"
                    variant="tertiary"
                    href={invoice.pdfUrl}
                    prefixIcon="download"
                    aria-label={`${labels.invoices.pdf}: ${invoice.number ?? labels.formatDate(invoice.date)}`}
                  >
                    {labels.invoices.pdf}
                  </Button>
                )}
              </Row>
            </Row>
          ))}
        </Column>
      )}
    </BillingPanel>
  );
}
