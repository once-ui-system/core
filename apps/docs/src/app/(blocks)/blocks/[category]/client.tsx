"use client";

import { type Breadcrumbs, Column, Row, Text } from "@once-ui-system/core";
import dynamic from "next/dynamic";
import { type ComponentProps, type ComponentType, createContext, useContext } from "react";
import DocsLayout from "@/app/(blocks)/blocks/components/layout";

/** The category's heading and one-line description, read on the server. */
export interface BlocksIntro {
  title: string;
  description: string;
  breadcrumbs?: ComponentProps<typeof Breadcrumbs>["items"];
}

const IntroContext = createContext<BlocksIntro | null>(null);

/**
 * What a category shows until its client-only gallery has loaded, and what the
 * server renders: the page's h1 and description in the gallery's own header,
 * so crawlers and readers without JavaScript get them too.
 */
function Intro() {
  const intro = useContext(IntroContext);
  if (!intro) return null;
  return (
    <DocsLayout
      title={intro.title}
      description={intro.description}
      breadcrumbs={intro.breadcrumbs}
      pagination={false}
    >
      <Column fillWidth minHeight="20rem" />
    </DocsLayout>
  );
}

const categoryPages: Record<string, ComponentType<object>> = {
  quickStart: dynamic(() => import("@/app/(blocks)/blocks/components/demo/QuickStart"), {
    ssr: false,
    loading: Intro,
  }),

  contact: dynamic(() => import("@/app/(blocks)/blocks/components/demo/Contact"), {
    ssr: false,
    loading: Intro,
  }),
  careers: dynamic(() => import("@/app/(blocks)/blocks/components/demo/Careers"), {
    ssr: false,
    loading: Intro,
  }),
  authentication: dynamic(() => import("@/app/(blocks)/blocks/components/demo/Authentication"), {
    ssr: false,
    loading: Intro,
  }),
  pricing: dynamic(() => import("@/app/(blocks)/blocks/components/demo/Pricing"), {
    ssr: false,
    loading: Intro,
  }),
  settings: dynamic(() => import("@/app/(blocks)/blocks/components/demo/Settings"), {
    ssr: false,
    loading: Intro,
  }),
  blog: dynamic(() => import("@/app/(blocks)/blocks/components/demo/Blog"), {
    ssr: false,
    loading: Intro,
  }),
  social: dynamic(() => import("@/app/(blocks)/blocks/components/demo/Social"), {
    ssr: false,
    loading: Intro,
  }),
  about: dynamic(() => import("@/app/(blocks)/blocks/components/demo/About"), {
    ssr: false,
    loading: Intro,
  }),
  dashboard: dynamic(() => import("@/app/(blocks)/blocks/components/demo/Dashboard"), {
    ssr: false,
    loading: Intro,
  }),
  productivity: dynamic(() => import("@/app/(blocks)/blocks/components/demo/Productivity"), {
    ssr: false,
    loading: Intro,
  }),
  streaming: dynamic(() => import("@/app/(blocks)/blocks/components/demo/Streaming"), {
    ssr: false,
    loading: Intro,
  }),
  waitlist: dynamic(() => import("@/app/(blocks)/blocks/components/demo/Waitlist"), {
    ssr: false,
    loading: Intro,
  }),
  ecommerce: dynamic(() => import("@/app/(blocks)/blocks/components/demo/Ecommerce"), {
    ssr: false,
    loading: Intro,
  }),

  features: dynamic(() => import("@/app/(blocks)/blocks/components/demo/Features"), {
    ssr: false,
    loading: Intro,
  }),
  bento: dynamic(() => import("@/app/(blocks)/blocks/components/demo/Bento"), {
    ssr: false,
    loading: Intro,
  }),
  faq: dynamic(() => import("@/app/(blocks)/blocks/components/demo/Faq"), {
    ssr: false,
    loading: Intro,
  }),
  newsletter: dynamic(() => import("@/app/(blocks)/blocks/components/demo/Newsletter"), {
    ssr: false,
    loading: Intro,
  }),
  plans: dynamic(() => import("@/app/(blocks)/blocks/components/demo/Plans"), {
    ssr: false,
    loading: Intro,
  }),
  hero: dynamic(() => import("@/app/(blocks)/blocks/components/demo/Hero"), {
    ssr: false,
    loading: Intro,
  }),
  sidebar: dynamic(() => import("@/app/(blocks)/blocks/components/demo/Sidebar"), {
    ssr: false,
    loading: Intro,
  }),
  header: dynamic(() => import("@/app/(blocks)/blocks/components/demo/Header"), {
    ssr: false,
    loading: Intro,
  }),
  footer: dynamic(() => import("@/app/(blocks)/blocks/components/demo/Footer"), {
    ssr: false,
    loading: Intro,
  }),
  cookie: dynamic(() => import("@/app/(blocks)/blocks/components/demo/Cookie"), {
    ssr: false,
    loading: Intro,
  }),
  testimonial: dynamic(() => import("@/app/(blocks)/blocks/components/demo/Testimonial"), {
    ssr: false,
    loading: Intro,
  }),
  widgets: dynamic(() => import("@/app/(blocks)/blocks/components/demo/Widgets"), {
    ssr: false,
    loading: Intro,
  }),

  changelog: dynamic(() => import("@/app/(blocks)/blocks/components/demo/Changelog"), {
    ssr: false,
    loading: Intro,
  }),
  billing: dynamic(() => import("@/app/(blocks)/blocks/components/demo/Billing"), {
    ssr: false,
    loading: Intro,
  }),
  onboarding: dynamic(() => import("@/app/(blocks)/blocks/components/demo/Onboarding"), {
    ssr: false,
    loading: Intro,
  }),
  cta: dynamic(() => import("@/app/(blocks)/blocks/components/demo/Cta"), {
    ssr: false,
    loading: Intro,
  }),
  stats: dynamic(() => import("@/app/(blocks)/blocks/components/demo/Stats"), {
    ssr: false,
    loading: Intro,
  }),

  background: dynamic(() => import("@/app/(blocks)/blocks/components/demo/Background"), {
    ssr: false,
    loading: Intro,
  }),
};

interface BlocksClientProps {
  category: string;
  intro: BlocksIntro;
}

export function BlocksClient({ category, intro }: BlocksClientProps) {
  const Component = categoryPages[category as keyof typeof categoryPages];

  return (
    <IntroContext.Provider value={intro}>
      <Row fill minHeight="20rem" center>
        {Component ? <Component /> : <Text align="center">No blocks found for {category}</Text>}
      </Row>
    </IntroContext.Provider>
  );
}
