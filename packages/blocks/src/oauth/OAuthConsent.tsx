"use client";

import {
  Avatar,
  Button,
  Checkbox,
  Column,
  Feedback,
  Heading,
  Icon,
  type IconName,
  Line,
  Media,
  Row,
  Spinner,
  Text,
} from "@once-ui-system/core";
import { type MouseEvent, type ReactNode, useId } from "react";

/**
 * The OAuth consent screen an assistant (Claude, ChatGPT, Cursor) lands on
 * when it connects to an app's MCP server: the two logos joined, who is
 * asking, what it will be able to do, the places it may do it in (venues,
 * workspaces, sites) as checkbox cards, where the person goes back to, and
 * Deny / Approve.
 *
 * It draws only. Each app keeps its own OAuth server and decides what Approve
 * and Deny do. Words come in as props, so it works with any i18n.
 */

/** A logo or avatar on the screen: an image or, failing that, a letter. */
export type ConsentAvatar = { src: string; unoptimized?: boolean } | { value: string };

/**
 * The connecting app's logo: its own mark when the redirect URI proves who it
 * is, else the https logo it registered, else its initial. Never pick a mark
 * by name: anyone can register a client called "Claude".
 */
export function consentClientAvatar(client: {
  name: string;
  mark?: string | null;
  logo?: string | null;
}): ConsentAvatar {
  if (client.mark) return { src: client.mark };
  if (client.logo?.startsWith("https://")) return { src: client.logo, unoptimized: true };
  return { value: (client.name.trim().slice(0, 1) || "?").toUpperCase() };
}

/** The host a redirect URI sends the person back to, or a scheme for apps (cursor://). */
export function consentReturnHost(redirectUri: string | null | undefined): string | null {
  if (!redirectUri) return null;
  try {
    const url = new URL(redirectUri);
    return url.host || url.protocol.replace(/:$/, "");
  } catch {
    return null;
  }
}

function ConsentShell({ backdrop, children }: { backdrop?: ReactNode; children: ReactNode }) {
  return (
    <Column fillWidth flex={1} center paddingY="xl" paddingX="16">
      {backdrop}
      <Column
        maxWidth={480}
        maxHeight="calc(100vh - 2rem)"
        overflowY="auto"
        gap="24"
        padding="32"
        radius="xl"
        border="neutral-alpha-medium"
        background="surface"
        shadow="l"
        s={{ padding: "20" }}
      >
        {children}
      </Column>
    </Column>
  );
}

/** A logo on a rounded tile, the same size whether it is an image or a letter. */
function LogoTile({ logo, label }: { logo: ConsentAvatar; label?: string }) {
  return (
    <Row
      width="64"
      minWidth="64"
      height="64"
      center
      radius="l"
      border="neutral-alpha-medium"
      background="page"
      overflow="hidden"
      aria-label={label}
      role={label ? "img" : undefined}
    >
      {"src" in logo ? (
        <Media
          src={logo.src}
          unoptimized={logo.unoptimized}
          alt=""
          width={40}
          height={40}
          objectFit="contain"
          aspectRatio="1"
          sizes="40px"
        />
      ) : (
        <Text textVariant="heading-strong-m" onBackground="neutral-strong">
          {logo.value}
        </Text>
      )}
    </Row>
  );
}

export interface ConsentLogosProps {
  client: ConsentAvatar;
  product: ConsentAvatar;
  /** Names read out for the two logos. */
  clientName?: string;
  productName?: string;
}

/** The two logos with a link between them: who connects to what. */
export function ConsentLogos({ client, product, clientName, productName }: ConsentLogosProps) {
  return (
    <Row center gap="8">
      <LogoTile logo={client} label={clientName} />
      <Row vertical="center" gap="4" aria-hidden="true">
        <Line width={24} background="neutral-alpha-medium" />
        <Row
          width={28}
          height={28}
          center
          radius="full"
          border="neutral-alpha-medium"
          background="surface"
        >
          <Icon name="arrowsRightLeft" size="xs" onBackground="neutral-weak" />
        </Row>
        <Line width={24} background="neutral-alpha-medium" />
      </Row>
      <LogoTile logo={product} label={productName} />
    </Row>
  );
}

/** One place the app may act in: a venue, a workspace, a site. */
export interface ConsentChoice {
  id: string;
  name: string;
  /** A second line: a role, a URL, "Owner". */
  description?: ReactNode;
  /** Its logo or initial. Without one, `icon` or the name's initial. */
  avatar?: ConsentAvatar;
  icon?: IconName;
  /** Can't be picked, with `description` saying why. */
  disabled?: boolean;
}

export interface ConsentChoiceListProps {
  items: ConsentChoice[];
  /** The ids picked. */
  selected: string[];
  onSelectedChange: (ids: string[]) => void;
  /** More than one at a time. Default true; false makes it a pick-one list. */
  multiple?: boolean;
  /** Heading over the cards: "Venues it can use". */
  title?: string;
  /** "Select all" toggle beside the title, for a multiple list of three or more. */
  selectAllLabel?: string;
  disabled?: boolean;
}

function ChoiceMark({ item }: { item: ConsentChoice }) {
  if (item.avatar) {
    return "src" in item.avatar ? (
      <Avatar size="m" src={item.avatar.src} unoptimized={item.avatar.unoptimized} />
    ) : (
      <Avatar size="m" value={item.avatar.value} />
    );
  }
  if (item.icon) {
    return (
      <Row
        width={32}
        minWidth={32}
        height={32}
        center
        radius="m"
        border
        background="neutral-alpha-weak"
      >
        <Icon name={item.icon} size="s" onBackground="neutral-medium" />
      </Row>
    );
  }
  return <Avatar size="m" value={(item.name.trim().slice(0, 1) || "?").toUpperCase()} />;
}

function ChoiceCard({
  item,
  checked,
  disabled,
  onToggle,
}: {
  item: ConsentChoice;
  checked: boolean;
  disabled: boolean;
  onToggle: () => void;
}) {
  const descriptionId = useId();
  // The whole card toggles. Clicks on the box itself (and the hidden input it
  // clicks) are the box's own, so the card leaves them alone.
  const onCardClick = (event: MouseEvent<HTMLElement>) => {
    if (disabled) return;
    const target = event.target as HTMLElement;
    if (target.closest('[role="checkbox"], input')) return;
    onToggle();
  };
  return (
    <Row
      fillWidth
      gap="12"
      vertical="center"
      paddingX="16"
      paddingY="12"
      radius="l"
      border={checked ? "brand-alpha-strong" : "neutral-alpha-medium"}
      background={checked ? "brand-alpha-weak" : "surface"}
      cursor={disabled ? "not-allowed" : "interactive"}
      opacity={disabled ? 60 : undefined}
      transition="micro-medium"
      onClick={onCardClick}
      data-checked={checked || undefined}
    >
      <ChoiceMark item={item} />
      <Column flex={1} minWidth={0} gap="2">
        <Text textVariant="label-strong-m" onBackground="neutral-strong" truncate>
          {item.name}
        </Text>
        {item.description && (
          <Text id={descriptionId} textVariant="body-default-xs" onBackground="neutral-weak">
            {item.description}
          </Text>
        )}
      </Column>
      <Checkbox
        aria-label={item.name}
        aria-describedby={item.description ? descriptionId : undefined}
        checked={checked}
        disabled={disabled}
        onCheckedChange={onToggle}
      />
    </Row>
  );
}

/**
 * The places an app may act in, as checkbox cards with each one's logo and
 * name. Picking several lets one connection reach all of them, so the person
 * does not reconnect to switch.
 */
export function ConsentChoiceList({
  items,
  selected,
  onSelectedChange,
  multiple = true,
  title,
  selectAllLabel,
  disabled = false,
}: ConsentChoiceListProps) {
  const pickable = items.filter((item) => !item.disabled).map((item) => item.id);
  const allPicked = pickable.length > 0 && pickable.every((id) => selected.includes(id));
  const somePicked = pickable.some((id) => selected.includes(id));

  const toggle = (id: string) => {
    if (!multiple) {
      onSelectedChange([id]);
      return;
    }
    onSelectedChange(selected.includes(id) ? selected.filter((s) => s !== id) : [...selected, id]);
  };

  const toggleAll = () => onSelectedChange(allPicked ? [] : pickable);

  const showSelectAll = multiple && selectAllLabel && pickable.length >= 3;

  return (
    <Column fillWidth gap="8" role="group" aria-label={title} flex={1} minHeight="0">
      {(title || showSelectAll) && (
        <Row
          fillWidth
          vertical="center"
          horizontal="between"
          gap="12"
          paddingLeft="4"
          paddingRight="16"
        >
          {title && (
            <Text textVariant="label-default-s" onBackground="neutral-weak">
              {title}
            </Text>
          )}
          {showSelectAll && (
            // Label first, box last: the box sits in the column of the cards' boxes.
            <Row vertical="center" gap="12">
              <Row
                aria-hidden="true"
                cursor={disabled ? "not-allowed" : "interactive"}
                onClick={disabled ? undefined : toggleAll}
              >
                <Text textVariant="label-default-s" onBackground="neutral-medium">
                  {selectAllLabel}
                </Text>
              </Row>
              <Checkbox
                aria-label={selectAllLabel}
                checked={allPicked}
                indeterminate={somePicked && !allPicked}
                disabled={disabled}
                onCheckedChange={toggleAll}
              />
            </Row>
          )}
        </Row>
      )}
      {/* A long list scrolls here, not the whole card, and never shrinks
          below about two and a half cards. */}
      <Column fillWidth gap="8" flex={1} minHeight={176} overflowY="auto" scrollbar="minimal">
        {items.map((item) => (
          <ChoiceCard
            key={item.id}
            item={item}
            checked={selected.includes(item.id)}
            disabled={disabled || Boolean(item.disabled)}
            onToggle={() => toggle(item.id)}
          />
        ))}
      </Column>
    </Column>
  );
}

export interface OAuthConsentNoticeProps {
  title: string;
  description?: string;
  /** A failed or expired request: shown as a danger notice. */
  danger?: boolean;
  /** Still reading the request. */
  loading?: boolean;
  backdrop?: ReactNode;
}

/** The same card for the states around the screen: nothing to approve, expired, loading. */
export function OAuthConsentNotice({
  title,
  description,
  danger,
  loading,
  backdrop,
}: OAuthConsentNoticeProps) {
  return (
    <ConsentShell backdrop={backdrop}>
      {loading ? (
        <Column fillWidth horizontal="center" gap="16" paddingY="16">
          <Spinner size="l" aria-label={title} />
          <Text onBackground="neutral-weak">{title}</Text>
        </Column>
      ) : danger ? (
        <Feedback tone="danger" title={title} description={description} />
      ) : (
        <Column fillWidth gap="8">
          <Heading as="h1" textVariant="heading-strong-l" wrap="balance">
            {title}
          </Heading>
          {description && (
            <Text textVariant="body-default-s" onBackground="neutral-weak" wrap="balance">
              {description}
            </Text>
          )}
        </Column>
      )}
    </ConsentShell>
  );
}

/** The box of what the app will be able to do: one line each, and what it will not do. */
export interface ConsentPermissions {
  title: string;
  /** `icon` is a name from the app's icon registry; a check when left out. */
  items: ConsentPermission[];
  /** What it will not be able to do, under the list. */
  note?: ReactNode;
}

export interface ConsentPermission {
  text: string;
  icon?: IconName;
}

export interface OAuthConsentProps {
  /** The connecting app's logo, from `consentClientAvatar`. */
  client: ConsentAvatar;
  /** This app's mark on a white square, so it reads in both themes. */
  product: ConsentAvatar;
  /** Names read out for the two logos. */
  clientName?: string;
  productName?: string;
  /** "Claude wants to use Tavilio". */
  title: string;
  /** Usually "Signed in as name@example.com". */
  subtitle?: ReactNode;
  /** What the app will be able to do. */
  permissions?: ConsentPermissions;
  /**
   * The places it may act in, as checkbox cards. Approve stays off until one
   * is picked. Leave it out when the grant covers the whole account.
   */
  choices?: ConsentChoiceListProps;
  /** Anything else the app asks between the choices and the buttons: an opt-in. */
  children?: ReactNode;
  /** Small print above the buttons: "Sends you back to claude.ai", "Revoke it in Settings". */
  notes?: string[];
  /** A failed answer. */
  error?: { title?: string; description: string } | null;
  approveLabel: string;
  denyLabel: string;
  /** Which answer is on its way; both buttons are off meanwhile. */
  pending?: "approve" | "deny" | null;
  /** Approve is off, for example until a workspace is picked. */
  approveDisabled?: boolean;
  onApprove: () => void;
  onDeny: () => void;
  /** Decoration behind the card. */
  backdrop?: ReactNode;
}

export function OAuthConsent({
  client,
  product,
  clientName,
  productName,
  title,
  subtitle,
  permissions,
  choices,
  children,
  notes,
  error,
  approveLabel,
  denyLabel,
  pending = null,
  approveDisabled,
  onApprove,
  onDeny,
  backdrop,
}: OAuthConsentProps) {
  const nothingPicked = choices ? choices.selected.length === 0 : false;
  return (
    <ConsentShell backdrop={backdrop}>
      <Column fillWidth gap="20" horizontal="center">
        <ConsentLogos
          client={client}
          product={product}
          clientName={clientName}
          productName={productName}
        />
        <Column fillWidth gap="8" horizontal="center" align="center">
          <Heading as="h1" textVariant="heading-strong-l" wrap="balance" align="center">
            {title}
          </Heading>
          {subtitle && (
            <Text
              textVariant="body-default-s"
              onBackground="neutral-weak"
              wrap="balance"
              align="center"
            >
              {subtitle}
            </Text>
          )}
        </Column>
      </Column>

      {choices && choices.items.length > 0 && (
        <ConsentChoiceList {...choices} disabled={choices.disabled || pending !== null} />
      )}

      {permissions && permissions.items.length > 0 && (
        <Column fillWidth gap="12" paddingX="4">
          <Text textVariant="label-default-s" onBackground="neutral-weak">
            {permissions.title}
          </Text>
          <Column as="ul" fillWidth gap="12" margin="0" padding="0" style={{ listStyle: "none" }}>
            {permissions.items.map((item) => (
              <Row as="li" key={item.text} fillWidth gap="12" vertical="center">
                <Row
                  width={24}
                  minWidth={24}
                  height={24}
                  center
                  radius="full"
                  background="brand-alpha-weak"
                >
                  <Icon name={item.icon ?? "check"} size="xs" onBackground="brand-medium" />
                </Row>
                <Text textVariant="body-default-s" onBackground="neutral-strong" wrap="balance">
                  {item.text}
                </Text>
              </Row>
            ))}
          </Column>
          {permissions.note && (
            <Row fillWidth gap="12" vertical="center">
              <Row width={24} minWidth={24} height={24} center>
                <Icon name="lock" size="xs" onBackground="neutral-weak" />
              </Row>
              <Text textVariant="body-default-s" onBackground="neutral-weak" wrap="balance">
                {permissions.note}
              </Text>
            </Row>
          )}
        </Column>
      )}

      {children}

      {error && <Feedback tone="danger" title={error.title} description={error.description} />}

      <Column fillWidth gap="16">
        <Line background="neutral-alpha-weak" />
        {notes && notes.length > 0 && (
          <Column fillWidth gap="4">
            {notes.map((note) => (
              <Text
                key={note}
                textVariant="body-default-xs"
                onBackground="neutral-weak"
                wrap="balance"
              >
                {note}
              </Text>
            ))}
          </Column>
        )}
        <Row fillWidth gap="8">
          <Button
            fillWidth
            variant="secondary"
            label={denyLabel}
            loading={pending === "deny"}
            disabled={pending !== null}
            onClick={onDeny}
          />
          <Button
            fillWidth
            label={approveLabel}
            loading={pending === "approve"}
            disabled={pending !== null || approveDisabled || nothingPicked}
            onClick={onApprove}
          />
        </Row>
      </Column>
    </ConsentShell>
  );
}
