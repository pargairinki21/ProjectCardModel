import { createReactBlockSpec } from "@blocknote/react";

export const ProjectCardBlock = createReactBlockSpec(
  {
    type: "projectCard" as const,
    propSchema: {
      title: {
        default: "Untitled Project",
      },
      content: {
        default: "[]",
      },
      previewImage: {
        default: "",
      },
    },
    content: "none",
  },
  {
    render: (props) => {
      // We'll import the component dynamically to avoid circular imports
      const React = require("react");
      const { ProjectCardComponent } = require("./ProjectCardComponent");
      return React.createElement(ProjectCardComponent, props);
    },
  }
);
