import { onMounted } from "vue";
import { typescript } from "monaco-editor";

import EditorWorker from "monaco-editor/editor/editor.worker.js?worker";

export function useMonacoEditorWorkers() {
  onMounted(() => {
    self.MonacoEnvironment ||= {};
    self.MonacoEnvironment.getWorker = () => new EditorWorker();

    // Turn off the TypeScript and JavaScript language features. They need the TypeScript worker, which is not loaded.
    typescript.typescriptDefaults.setModeConfiguration({});
    typescript.javascriptDefaults.setModeConfiguration({});
  });
}
