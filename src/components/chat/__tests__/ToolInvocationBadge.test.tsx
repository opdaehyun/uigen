import { test, expect, afterEach } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";
import { ToolInvocationBadge } from "../ToolInvocationBadge";

afterEach(() => {
  cleanup();
});

test("shows 'Creating' message for str_replace_editor create command", () => {
  render(
    <ToolInvocationBadge
      toolName="str_replace_editor"
      args={{ command: "create", path: "/components/Button.jsx" }}
      state="result"
    />
  );

  expect(screen.getByText("Creating Button.jsx")).toBeDefined();
});

test("shows 'Editing' message for str_replace_editor str_replace command", () => {
  render(
    <ToolInvocationBadge
      toolName="str_replace_editor"
      args={{ command: "str_replace", path: "/App.jsx" }}
      state="result"
    />
  );

  expect(screen.getByText("Editing App.jsx")).toBeDefined();
});

test("shows 'Editing' message for str_replace_editor insert command", () => {
  render(
    <ToolInvocationBadge
      toolName="str_replace_editor"
      args={{ command: "insert", path: "/utils/helpers.js" }}
      state="result"
    />
  );

  expect(screen.getByText("Editing helpers.js")).toBeDefined();
});

test("shows 'Viewing' message for str_replace_editor view command", () => {
  render(
    <ToolInvocationBadge
      toolName="str_replace_editor"
      args={{ command: "view", path: "/styles/main.css" }}
      state="result"
    />
  );

  expect(screen.getByText("Viewing main.css")).toBeDefined();
});

test("shows 'Renaming' message for file_manager rename command", () => {
  render(
    <ToolInvocationBadge
      toolName="file_manager"
      args={{ command: "rename", path: "/old.jsx", new_path: "/new.jsx" }}
      state="result"
    />
  );

  expect(screen.getByText("Renaming old.jsx → new.jsx")).toBeDefined();
});

test("shows 'Deleting' message for file_manager delete command", () => {
  render(
    <ToolInvocationBadge
      toolName="file_manager"
      args={{ command: "delete", path: "/temp/unused.js" }}
      state="result"
    />
  );

  expect(screen.getByText("Deleting unused.js")).toBeDefined();
});

test("shows green indicator when state is result", () => {
  const { container } = render(
    <ToolInvocationBadge
      toolName="str_replace_editor"
      args={{ command: "create", path: "/App.jsx" }}
      state="result"
    />
  );

  const greenDot = container.querySelector(".bg-emerald-500");
  expect(greenDot).toBeDefined();
});

test("shows loading spinner when state is call", () => {
  const { container } = render(
    <ToolInvocationBadge
      toolName="str_replace_editor"
      args={{ command: "create", path: "/App.jsx" }}
      state="call"
    />
  );

  const spinner = container.querySelector(".animate-spin");
  expect(spinner).toBeDefined();
});

test("shows loading spinner when state is partial-call", () => {
  const { container } = render(
    <ToolInvocationBadge
      toolName="str_replace_editor"
      args={{ command: "create", path: "/App.jsx" }}
      state="partial-call"
    />
  );

  const spinner = container.querySelector(".animate-spin");
  expect(spinner).toBeDefined();
});

test("handles missing args gracefully", () => {
  render(
    <ToolInvocationBadge
      toolName="str_replace_editor"
      args={undefined}
      state="result"
    />
  );

  expect(screen.getByText("Processing file")).toBeDefined();
});

test("handles missing path gracefully for create command", () => {
  render(
    <ToolInvocationBadge
      toolName="str_replace_editor"
      args={{ command: "create" }}
      state="result"
    />
  );

  expect(screen.getByText("Creating file")).toBeDefined();
});

test("shows tool name for unknown tools", () => {
  render(
    <ToolInvocationBadge
      toolName="custom_tool"
      args={{ some: "args" }}
      state="result"
    />
  );

  expect(screen.getByText("custom_tool")).toBeDefined();
});

test("extracts filename from nested path", () => {
  render(
    <ToolInvocationBadge
      toolName="str_replace_editor"
      args={{ command: "create", path: "/deep/nested/path/Component.tsx" }}
      state="result"
    />
  );

  expect(screen.getByText("Creating Component.tsx")).toBeDefined();
});
