<template>
  <div ref="editorElem" class="editor-element"></div>
</template>

<script lang="ts" setup>
import { onMounted, onUnmounted, ref, shallowRef } from "vue";
import * as monaco from "monaco-editor";
import { File } from "@/api/models";
import { useMetadataStore } from "@/stores/report";
import { useMonacoEditorWorkers } from "@/composables/useMonacoEditorWorkers";
import { monacoLanguage } from "@/util/MonacoLanguage";

interface Props {
  file: File;
}

const props = withDefaults(defineProps<Props>(), {});
const metadata = useMetadataStore();
// Call before onMounted(initialize). The worker must be set before monaco.editor.create.
useMonacoEditorWorkers();

// Editor template ref
const editorElem = ref<HTMLElement>();
// Monaco editor
const editor = shallowRef<monaco.editor.IStandaloneCodeEditor>();

// Initialize the editor.
const initialize = (): void => {
  if (!editorElem.value) return;

  // Monaco editor
  editor.value = monaco.editor.create(editorElem.value, {
    value: props.file.content,
    language: monacoLanguage(metadata.metadata.language),
    readOnly: true,
    smoothScrolling: true,
    automaticLayout: true,
    renderLineHighlight: "none",
    renderValidationDecorations: "off",
    contextmenu: false,
    scrollBeyondLastLine: false,
    minimap: {
      enabled: true,
    },
  });
};

// Destroy the editor.
const destroy = (): void => {
  editor.value?.dispose();
};

// Initialize the editor when the component is mounted.
onMounted(() => initialize());

// Destroy the editor when the component is unmounted.
onUnmounted(() => destroy());
</script>
