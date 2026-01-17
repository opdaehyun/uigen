"use client";

import { Loader2, FilePlus, FileEdit, Eye, Trash2, FileOutput, Wrench } from "lucide-react";

interface ToolInvocationBadgeProps {
  toolName: string;
  args?: Record<string, unknown>;
  state: "partial-call" | "call" | "result";
}

interface ToolMessage {
  icon: React.ReactNode;
  label: string;
}

function getFileName(path: unknown): string {
  if (typeof path !== "string") return "";
  const parts = path.split("/");
  return parts[parts.length - 1] || path;
}

function getToolMessage(
  toolName: string,
  args?: Record<string, unknown>
): ToolMessage {
  const command = args?.command as string | undefined;
  const path = args?.path;
  const fileName = getFileName(path);

  if (toolName === "str_replace_editor") {
    switch (command) {
      case "create":
        return {
          icon: <FilePlus className="w-3 h-3" />,
          label: fileName ? `Creating ${fileName}` : "Creating file",
        };
      case "str_replace":
        return {
          icon: <FileEdit className="w-3 h-3" />,
          label: fileName ? `Editing ${fileName}` : "Editing file",
        };
      case "insert":
        return {
          icon: <FileEdit className="w-3 h-3" />,
          label: fileName ? `Editing ${fileName}` : "Inserting into file",
        };
      case "view":
        return {
          icon: <Eye className="w-3 h-3" />,
          label: fileName ? `Viewing ${fileName}` : "Viewing file",
        };
      default:
        return {
          icon: <FileEdit className="w-3 h-3" />,
          label: fileName ? `Processing ${fileName}` : "Processing file",
        };
    }
  }

  if (toolName === "file_manager") {
    const newPath = args?.new_path;
    const newFileName = getFileName(newPath);

    switch (command) {
      case "rename":
        return {
          icon: <FileOutput className="w-3 h-3" />,
          label:
            fileName && newFileName
              ? `Renaming ${fileName} → ${newFileName}`
              : "Renaming file",
        };
      case "delete":
        return {
          icon: <Trash2 className="w-3 h-3" />,
          label: fileName ? `Deleting ${fileName}` : "Deleting file",
        };
      default:
        return {
          icon: <Wrench className="w-3 h-3" />,
          label: "Managing files",
        };
    }
  }

  return {
    icon: <Wrench className="w-3 h-3" />,
    label: toolName,
  };
}

export function ToolInvocationBadge({
  toolName,
  args,
  state,
}: ToolInvocationBadgeProps) {
  const isComplete = state === "result";
  const { icon, label } = getToolMessage(toolName, args);

  return (
    <div className="inline-flex items-center gap-2 mt-2 px-3 py-1.5 bg-neutral-50 rounded-lg text-xs font-medium border border-neutral-200">
      {isComplete ? (
        <>
          <div className="w-2 h-2 rounded-full bg-emerald-500" />
          <span className="text-neutral-600">{icon}</span>
          <span className="text-neutral-700">{label}</span>
        </>
      ) : (
        <>
          <Loader2 className="w-3 h-3 animate-spin text-blue-600" />
          <span className="text-neutral-600">{icon}</span>
          <span className="text-neutral-700">{label}</span>
        </>
      )}
    </div>
  );
}
