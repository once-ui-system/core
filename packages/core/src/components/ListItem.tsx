import React from "react";
import classNames from "../utils/cx.js";
import styles from "./List.module.scss";
import { Text } from "./Text.js";

interface ListItemProps extends Omit<React.ComponentProps<typeof Text>, "ref"> {
  ref?: React.Ref<HTMLLIElement>;
  children?: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
}

const ListItem = ({ ref, className, children, style, ...props }: ListItemProps) => {
  const listItemClass = classNames(styles.listItem, className);

  return (
    <Text
      as="li"
      ref={ref}
      className={classNames("padding-y-0 padding-right-0 padding-left-8", listItemClass)}
      style={style}
      {...props}
    >
      {children}
    </Text>
  );
};

ListItem.displayName = "ListItem";

export { ListItem };
