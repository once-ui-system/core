import { useState } from "react";
import { ScrollView } from "react-native";
import {
  Column,
  ConfirmButton,
  Heading,
  Logo,
  SegmentedControl,
  Select,
  Setting,
  Slider,
  SmartLink,
  Switch,
  Text,
  ThemeSwitcher,
  useTheme,
} from "../src";

/** Venue settings as stacked pill rows: core's Setting on a phone. */
export function Settings() {
  const theme = useTheme();
  const [push, setPush] = useState(true);
  const [reminders, setReminders] = useState(true);
  return (
    <ScrollView style={{ backgroundColor: theme.color("page-background") }}>
      <Column padding="20" gap="24" safeArea={["top"]}>
        <Logo text="Morning Coffee" symbol="coffee" tone="brand" size="s" />
        <Heading textVariant="heading-strong-xl">Settings</Heading>
        <Column gap="8">
          <Text textVariant="label-default-s" onBackground="neutral-weak" paddingX="12">
            Notifications
          </Text>
          <Setting variant="pill" label="Appearance">
            <ThemeSwitcher />
          </Setting>
          <Setting variant="pill" label="Push notifications" info="When a booking comes in">
            <Switch checked={push} onCheckedChange={setPush} />
          </Setting>
          <Setting variant="pill" label="Language">
            <Select
              defaultValue="en"
              options={[
                { value: "en", label: "English" },
                { value: "hu", label: "Magyar" },
              ]}
            />
          </Setting>
          <Setting variant="pill" label="Density">
            <SegmentedControl
              defaultValue="compact"
              buttons={[
                { value: "compact", label: "Small" },
                { value: "roomy", label: "Large" },
              ]}
            />
          </Setting>
          <Setting variant="pill" label="Volume">
            <Slider defaultValue={60} />
          </Setting>
        </Column>
        <Column gap="8">
          <Text textVariant="label-default-s" onBackground="neutral-weak" paddingX="12">
            Bookings
          </Text>
          <Setting
            label="Reminders"
            info="Guests get a text the day before"
            control={<Switch checked={reminders} onCheckedChange={setReminders} />}
            open={reminders}
          >
            <Setting label="Send at">
              <Select
                defaultValue="18"
                options={[
                  { value: "10", label: "10:00" },
                  { value: "18", label: "18:00" },
                ]}
              />
            </Setting>
          </Setting>
          <Setting
            label="Table offset"
            axes={[
              { label: "X", control: <Slider defaultValue={30} /> },
              { label: "Y", control: <Slider defaultValue={70} /> },
            ]}
          />
        </Column>
        <ConfirmButton label="Delete venue" prefixIcon="trash" fillWidth onConfirm={() => {}} />
        <SmartLink href="https://once-ui.com/native" suffixIcon="arrowUpRight">
          Read the docs
        </SmartLink>
      </Column>
    </ScrollView>
  );
}
