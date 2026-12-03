import { createContext, useContext, type ReactNode } from "react";
import type { ShellRuntime } from "../runtime";
const RuntimeContext = createContext<Pick<ShellRuntime, "copyText">>({});
export function RuntimeProvider({
  runtime,
  children,
}: {
  runtime: Pick<ShellRuntime, "copyText">;
  children: ReactNode;
}) {
  return (
    <RuntimeContext.Provider value={runtime}>
      {children}
    </RuntimeContext.Provider>
  );
}
export function useCopyText() {
  const { copyText } = useContext(RuntimeContext);
  return async (text: string) => {
    if (!copyText) throw new Error("clipboard_unavailable");
    await copyText(text);
  };
}
