import { Block } from "@blocknote/core";

export interface ProjectCardProps {
  title: string;
  content: Block[];
  previewImage?: string;
}

export interface ProjectCardBlockProps {
  block: {
    props: ProjectCardProps;
  };
  editor: any;
}
