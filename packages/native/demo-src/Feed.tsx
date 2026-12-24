import { useState } from "react";
import { Avatar, Column, Fade, Heading, HoverCard, InfiniteScroll, Row, Tag, Text } from "../src";

const GUESTS = ["Ingrid Moen", "Tom Reyes", "Aya Sato", "Noah Lind", "Clara Voss", "Eli Hart"];
const page = (from: number) =>
  Array.from({ length: 12 }, (_, i) => ({
    id: String(from + i),
    name: GUESTS[(from + i) % GUESTS.length],
    party: 2 + ((from + i) % 5),
    time: `${17 + ((from + i) % 5)}:${(from + i) % 2 ? "30" : "00"}`,
  }));

/** Past bookings, a page at a time, under a header and a footer the list fades into. */
export function Feed() {
  const [rows, setRows] = useState(page(0));
  return (
    <Column fill background="page">
      <Heading padding="16" textVariant="heading-strong-l">
        Past bookings
      </Heading>
      <Column flex={1}>
        <InfiniteScroll
          flex={1}
          paddingX="16"
          paddingTop="16"
          paddingBottom="48"
          gap="8"
          items={rows}
          loadMore={async () => {
            await new Promise((done) => setTimeout(done, 1200));
            setRows((now) => [...now, ...page(now.length)]);
            return rows.length < 36;
          }}
          renderItem={(row) => (
            <Row
              background="surface"
              border="neutral-alpha-weak"
              radius="l"
              padding="12"
              gap="12"
              vertical="center"
            >
              <HoverCard
                placement="bottom-start"
                trigger={<Avatar size="m" value={row.name[0]} testID={`guest-${row.id}`} />}
              >
                <Column
                  padding="16"
                  gap="16"
                  radius="l"
                  background="page"
                  border="neutral-alpha-medium"
                  width={280}
                >
                  <Row gap="12" vertical="center">
                    <Avatar size="l" value={row.name[0]} />
                    <Column flex={1}>
                      <Text textVariant="heading-strong-s">{row.name}</Text>
                      <Text textVariant="body-default-s" onBackground="neutral-weak">
                        Regular since 2024
                      </Text>
                    </Column>
                  </Row>
                  <Row gap="8" wrap>
                    <Tag tone="neutral" label="Window table" />
                    <Tag tone="neutral" label="No nuts" />
                  </Row>
                </Column>
              </HoverCard>
              <Column flex={1}>
                <Text textVariant="label-strong-m">{row.name}</Text>
                <Text textVariant="body-default-s" onBackground="neutral-weak">
                  {`Party of ${row.party}`}
                </Text>
              </Column>
              <Tag tone="neutral" label={row.time} />
            </Row>
          )}
        />
        <Fade to="bottom" position="absolute" top="0" left="0" height={32} />
        <Fade
          to="top"
          position="absolute"
          bottom="0"
          left="0"
          height={96}
          pattern={{ display: true, size: "4" }}
        />
      </Column>
    </Column>
  );
}
