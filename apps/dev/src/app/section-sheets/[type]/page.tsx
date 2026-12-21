import { isSectionType, sectionComponents, sectionSchemas } from "@once-ui-system/blocks";
import { Column, Line, Row, Tag, Text } from "@once-ui-system/core";
import { notFound } from "next/navigation";
import { sheetContent } from "./content";

// Every layout of one page section, one under the other, filled with the same
// Fjell demo copy, for fine-tuning the layouts side by side:
// /section-sheets/hero, /section-sheets/features, …

export default async function SectionSheet({ params }: { params: Promise<{ type: string }> }) {
  const { type } = await params;
  if (!isSectionType(type)) notFound();
  const schema = sectionSchemas[type];
  const Section = sectionComponents[type];
  const props = { ...schema.sample, ...sheetContent[type] };

  return (
    <Column fillWidth gap="80" paddingY="40">
      {schema.layouts.map((layout, index) => (
        <Column key={layout} id={`layout-${layout}`} data-sheet-layout={layout} fillWidth gap="32">
          <Row fillWidth gap="12" vertical="center">
            <Tag size="l">{`${index + 1}. ${layout}`}</Tag>
            {index === 0 && (
              <Text textVariant="label-default-s" onBackground="neutral-weak">
                default
              </Text>
            )}
            <Line flex={1} />
            <Text textVariant="code-default-s" onBackground="neutral-weak">
              {`<${schema.component} layout="${layout}" />`}
            </Text>
          </Row>
          <Section {...props} layout={layout} />
        </Column>
      ))}
    </Column>
  );
}
