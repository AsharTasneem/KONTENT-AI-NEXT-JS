import React, { Fragment } from "react";

type RichTextMarkDef = {
  _key?: string;
  _type?: string;
  href?: string;
  [key: string]: unknown;
};

type RichTextSpan = {
  _key?: string;
  _type?: string;
  text?: string;
  marks?: string[];
};

export type PortableTextBlock = {
  _key?: string;
  _type?: string;
  style?: string;
  listItem?: string;
  level?: number;
  children?: RichTextSpan[];
  markDefs?: RichTextMarkDef[];
  [key: string]: unknown;
};

type BlockComponentProps = {
  children: React.ReactNode;
  value?: PortableTextBlock;
};

type ListComponentProps = {
  children: React.ReactNode;
};

type ListItemComponentProps = {
  children: React.ReactNode;
  value?: PortableTextBlock;
};

type MarkComponentProps = {
  children: React.ReactNode;
  value?: RichTextMarkDef;
};

export type PortableTextComponents = {
  block?: Record<string, React.ComponentType<BlockComponentProps>>;
  list?: Record<string, React.ComponentType<ListComponentProps>>;
  listItem?: Record<string, React.ComponentType<ListItemComponentProps>>;
  marks?: Record<string, React.ComponentType<MarkComponentProps>>;
  hardBreak?: React.ComponentType;
};

export type PortableTextReactComponents = PortableTextComponents;

type PortableTextProps = {
  value?: PortableTextBlock[] | null;
  components?: Partial<PortableTextComponents>;
};

const defaultBlockMap: Record<string, React.ElementType> = {
  blockquote: "blockquote",
  h1: "h1",
  h2: "h2",
  h3: "h3",
  h4: "h4",
  h5: "h5",
  h6: "h6",
  normal: "p",
};

function renderText(
  text: string,
  HardBreak?: React.ComponentType,
): React.ReactNode {
  const lines = text.split("\n");

  return lines.map((line, index) => (
    <Fragment key={index}>
      {line}
      {index < lines.length - 1 &&
        (HardBreak ? <HardBreak /> : <br />)}
    </Fragment>
  ));
}

function applyMarks(
  span: RichTextSpan,
  block: PortableTextBlock,
  components?: Partial<PortableTextComponents>,
): React.ReactNode {
  const HardBreak = components?.hardBreak;
  let content: React.ReactNode = renderText(span.text || "", HardBreak);

  for (const markKey of span.marks || []) {
    const mark = block.markDefs?.find((definition) => definition._key === markKey);
    const MarkComponent = mark?._type
      ? components?.marks?.[mark._type]
      : undefined;

    if (MarkComponent) {
      content = <MarkComponent value={mark}>{content}</MarkComponent>;
      continue;
    }

    if (mark?._type === "link") {
      content = (
        <a href={typeof mark.href === "string" ? mark.href : undefined}>
          {content}
        </a>
      );
      continue;
    }

    if (markKey === "strong") {
      content = <strong>{content}</strong>;
      continue;
    }

    if (markKey === "em") {
      content = <em>{content}</em>;
      continue;
    }

    if (markKey === "underline") {
      content = <u>{content}</u>;
    }
  }

  return content;
}

function renderBlock(
  block: PortableTextBlock,
  index: number,
  components?: Partial<PortableTextComponents>,
): React.ReactNode {
  const children = (block.children || []).map((span, spanIndex) => (
    <Fragment key={span._key || `${index}-${spanIndex}`}>
      {applyMarks(span, block, components)}
    </Fragment>
  ));

  const style = block.style || "normal";
  const BlockComponent = components?.block?.[style];

  if (BlockComponent) {
    return (
      <BlockComponent key={block._key || index} value={block}>
        {children}
      </BlockComponent>
    );
  }

  const Tag = defaultBlockMap[style] || "p";
  return <Tag key={block._key || index}>{children}</Tag>;
}

export function PortableText({
  value,
  components,
}: PortableTextProps): React.ReactElement | null {
  if (!value?.length) {
    return null;
  }

  const output: React.ReactNode[] = [];

  for (let index = 0; index < value.length; ) {
    const block = value[index];

    if (!block?.listItem) {
      output.push(renderBlock(block, index, components));
      index += 1;
      continue;
    }

    const listType = block.listItem;
    const items: PortableTextBlock[] = [];

    while (index < value.length && value[index]?.listItem === listType) {
      items.push(value[index]);
      index += 1;
    }

    const ListComponent = components?.list?.[listType];
    const ListItemComponent = components?.listItem?.[listType];
    const renderedItems = items.map((item, itemIndex) => {
      const itemChildren = (item.children || []).map((span, spanIndex) => (
        <Fragment key={span._key || `${itemIndex}-${spanIndex}`}>
          {applyMarks(span, item, components)}
        </Fragment>
      ));

      if (ListItemComponent) {
        return (
          <ListItemComponent
            key={item._key || `${itemIndex}`}
            value={item}
          >
            {itemChildren}
          </ListItemComponent>
        );
      }

      return <li key={item._key || `${itemIndex}`}>{itemChildren}</li>;
    });

    if (ListComponent) {
      output.push(
        <ListComponent key={items[0]?._key || `list-${index}`}>
          {renderedItems}
        </ListComponent>,
      );
      continue;
    }

    const DefaultListTag = listType === "number" ? "ol" : "ul";
    output.push(
      <DefaultListTag key={items[0]?._key || `list-${index}`}>
        {renderedItems}
      </DefaultListTag>,
    );
  }

  return <>{output}</>;
}
