import {
  Controls,
  Description,
  DocsContext,
  Primary,
  Stories,
  Subtitle,
  Title,
} from "@storybook/addon-docs/blocks";
import { createElement, useContext } from "react";

/** The message of a component's `deprecated` story parameter. */
function DeprecatedBanner() {
  const message = useContext(DocsContext).storyById().parameters.deprecated as
    string | undefined;

  return message
    ? createElement(
        "div",
        {
          style: {
            background: "#FFCA7A",
            color: "#3D2500",
            padding: "12px 16px",
            borderRadius: "8px",
          },
        },
        createElement("strong", null, "⚠ Deprecated"),
        createElement("br"),
        message,
      )
    : null;
}

export function DocsPage() {
  return [
    Title,
    DeprecatedBanner,
    Subtitle,
    Description,
    Primary,
    Controls,
    Stories,
  ].map((block, key) => createElement(block as () => null, { key }));
}
