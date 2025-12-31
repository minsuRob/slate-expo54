"use dom";
import "./styles.css";

import React, { useCallback, useMemo, useState } from "react";
import { createEditor, Descendant, Editor, Transforms } from "slate";
import { Slate, Editable, withReact, RenderElementProps, RenderLeafProps, ReactEditor } from "slate-react";
import { withHistory } from "slate-history";

import ToolbarPlugin from "./plugins/ToolbarPlugin";

const placeholder = "Enter some rich text...";

export default function EditorComponent({
  setPlainText,
  setEditorState,
}: {
  setPlainText: React.Dispatch<React.SetStateAction<string>>;
  setEditorState: React.Dispatch<React.SetStateAction<string | null>>;
}) {
  // Define initialValue inside component to avoid lazy loading issues
  const initialValue = useMemo<Descendant[]>(
    () => [
      {
        type: "paragraph",
        children: [{ text: "Welcome to Slate.js Editor" }],
      },
      {
        type: "bulleted-list",
        children: [
          {
            type: "list-item",
            children: [{ text: "First bullet item" }],
          },
          {
            type: "list-item",
            children: [{ text: "Second bullet item" }],
          },
          {
            type: "list-item",
            children: [{ text: "Third bullet item" }],
          },
        ],
      },
      {
        type: "paragraph",
        children: [{ text: "" }],
      },
      {
        type: "check-list",
        children: [
          {
            type: "check-list-item",
            checked: false,
            children: [{ text: "Unchecked task 1" }],
          },
          {
            type: "check-list-item",
            checked: true,
            children: [{ text: "Checked task 2" }],
          },
          {
            type: "check-list-item",
            checked: false,
            children: [{ text: "Unchecked task 3" }],
          },
          {
            type: "check-list-item",
            checked: true,
            children: [{ text: "Checked task 4" }],
          },
        ],
      },
      {
        type: "paragraph",
        children: [{ text: "" }],
      },
    ],
    []
  );

  const editor = useMemo(() => withHistory(withReact(createEditor())), []);

  const renderElement = useCallback((props: RenderElementProps) => {
    switch (props.element.type) {
      case "heading":
        const level = (props.element as any).level || 1;
        const HeadingTag = `h${level}` as keyof JSX.IntrinsicElements;
        return <HeadingTag {...props.attributes}>{props.children}</HeadingTag>;
      case "list-item":
        return (
          <li className="editor-listitem" {...props.attributes}>
            {props.children}
          </li>
        );
      case "numbered-list":
        return (
          <ol className="editor-list-ol" {...props.attributes}>
            {props.children}
          </ol>
        );
      case "bulleted-list":
        return (
          <ul className="editor-list-ul" {...props.attributes}>
            {props.children}
          </ul>
        );
      case "check-list":
        return (
          <ul className="editor-list-ul" {...props.attributes}>
            {props.children}
          </ul>
        );
      case "check-list-item":
        return (
          <li className="editor-listitem" {...props.attributes}>
            <input
              type="checkbox"
              checked={(props.element as any).checked || false}
              onChange={(e) => {
                const path = ReactEditor.findPath(editor, props.element);
                Transforms.setNodes(
                  editor,
                  { checked: e.target.checked },
                  { at: path }
                );
              }}
            />
            {props.children}
          </li>
        );
      case "block-quote":
        return (
          <blockquote className="editor-quote" {...props.attributes}>
            {props.children}
          </blockquote>
        );
      default:
        return (
          <p className="editor-paragraph" {...props.attributes}>
            {props.children}
          </p>
        );
    }
  }, [editor]);

  const renderLeaf = useCallback((props: RenderLeafProps) => {
    let className = "";
    if (props.leaf.bold) className += " editor-text-bold";
    if (props.leaf.italic) className += " editor-text-italic";
    if (props.leaf.underline) className += " editor-text-underline";
    if (props.leaf.strikethrough) className += " editor-text-strikethrough";
    if (props.leaf.code) className += " editor-text-code";

    return (
      <span {...props.attributes} className={className || undefined}>
        {props.children}
      </span>
    );
  }, []);

  const handleChange = useCallback(
    (newValue: Descendant[]) => {
      // Update editor state
      setEditorState(JSON.stringify(newValue));

      // Update plain text
      const text = newValue
        .map((node) => {
          if ("children" in node) {
            return node.children
              .map((child: any) => {
                if (typeof child.text === "string") {
                  return child.text;
                }
                return "";
              })
              .join("");
          }
          return "";
        })
        .join("\n");
      setPlainText(text);
    },
    [setPlainText, setEditorState]
  );

  return (
    <Slate 
      editor={editor} 
      initialValue={initialValue}
      onChange={handleChange}
    >
      <div className="editor-container">
        <ToolbarPlugin />
        <div className="editor-inner">
          <Editable
            renderElement={renderElement}
            renderLeaf={renderLeaf}
            placeholder={placeholder}
            className="editor-input"
            aria-placeholder={placeholder}
            autoFocus
          />
        </div>
      </div>
    </Slate>
  );
}
