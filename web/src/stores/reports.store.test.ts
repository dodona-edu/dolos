import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { createPinia, setActivePinia, type Pinia } from "pinia";
import { mount } from "@vue/test-utils";
import { defineComponent } from "vue";
import axios from "axios";
import { useReportsStore } from "./reports.store";

vi.mock("axios");
vi.mock("vue-router", () => ({ useRoute: () => ({ params: {} }) }));

describe("useReportsStore", () => {
  let pinia: Pinia;

  beforeEach(() => {
    vi.useFakeTimers();
    vi.resetAllMocks();
    localStorage.clear();
    pinia = createPinia();
    setActivePinia(pinia);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("stops polling a report when a poll fails", async () => {
    vi.mocked(axios.post).mockResolvedValue({
      status: 201,
      data: { id: "1", name: "Test", status: "queued" },
    });
    vi.mocked(axios.get).mockRejectedValue(new Error("Network Error"));
    const store = useReportsStore();

    await store.uploadReport("Test", new File([], "test.zip"));
    await vi.advanceTimersByTimeAsync(5000);

    expect(axios.get).toHaveBeenCalledTimes(1);
    expect(store.getReportById("1")?.status).toBe("api_error");
  });

  it("loads the other reports on mount when one report fails", async () => {
    localStorage.setItem("dolos:reports", JSON.stringify([
      { id: "1", name: "A", status: "running" },
      { id: "2", name: "B", status: "running" },
    ]));
    vi.mocked(axios.get)
      .mockRejectedValueOnce(new Error("Network Error"))
      .mockResolvedValueOnce({ status: 200, data: { id: "2", name: "B", status: "finished" } });

    // The store reloads all reports in onMounted, so it needs a component.
    mount(defineComponent({ setup: () => (useReportsStore(), () => null) }), {
      global: { plugins: [pinia] },
    });
    await vi.advanceTimersByTimeAsync(0);

    const store = useReportsStore();
    expect(store.getReportById("1")?.status).toBe("api_error");
    expect(store.getReportById("2")?.status).toBe("finished");
  });
});
