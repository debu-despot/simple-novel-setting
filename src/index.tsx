import { createRoot } from "react-dom/client";
import { NSettingEditor } from "./nSettingEditor";
import * as React from "react";

const root = createRoot(document.getElementById("app")!);
root.render(<NSettingEditor />);