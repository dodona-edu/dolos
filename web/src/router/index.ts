import { createRouter, createWebHashHistory } from "vue-router";
import AnalysisLayout from "@/layouts/AnalysisLayout.vue";
import UploadLayout from "@/layouts/UploadLayout.vue";

// Upload path
const uploadPathPrefix =
  import.meta.env.VITE_MODE === "server" ? "/" : "/upload";
// Analysis path
const analysisPathPrefix =
  import.meta.env.VITE_MODE === "server" ? "/reports/:referenceId" : "/";

const routes = [
  {
    path: analysisPathPrefix,
    name: "AnalysisMode",
    component: AnalysisLayout,
    children: [
      {
        path: "",
        name: "Overview",
        component: () => import("@/views/analysis/HomeView.vue"),
      },
      {
        path: "pairs",
        name: "Pairs",
        component: () => import("@/views/analysis/PairsView.vue"),
      },
      {
        path: "pairs/:pairId",
        name: "Pair",
        component: () => import("@/views/analysis/PairView.vue"),
      },
      {
        path: "submissions",
        name: "Submissions",
        component: () => import("@/views/analysis/SubmissionsView.vue"),
      },
      {
        path: "submissions/:fileId",
        name: "Submission",
        component: () => import("@/views/analysis/SubmissionView.vue"),
      },
      {
        path: "graph",
        name: "Graph",
        component: () => import("@/views/analysis/GraphView.vue"),
      },
      {
        path: "clusters",
        name: "Clusters",
        component: () => import("@/views/analysis/ClustersView.vue"),
      },
      {
        path: "clusters/:clusterId",
        name: "Cluster",
        component: () => import("@/views/analysis/ClusterView.vue"),
      },
    ],
  },

  {
    path: uploadPathPrefix,
    name: "UploadMode",
    component: UploadLayout,
    children: [
      {
        path: "",
        name: "Upload",
        component: () => import("@/views/upload/UploadView.vue"),
      },
      {
        path: "share/:reportId",
        name: "Share",
        component: () => import("@/views/upload/ShareView.vue"),
      },
    ],
  },

  {
    path: "/:pathMatch(.*)*",
    redirect: "/",
  },
];

const router = createRouter({
  history: createWebHashHistory(import.meta.env.BASE_URL),
  routes,
});

export default router;
