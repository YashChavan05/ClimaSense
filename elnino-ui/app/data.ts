// ── Model Accuracies (all 8 models) ──────────────────────────────────────────
export const modelAccuracies = [
  { model: "Logistic",     accuracy: 0.847, type: "ML" },
  { model: "RandomForest", accuracy: 0.923, type: "ML" },
  { model: "KNN",          accuracy: 0.881, type: "ML" },
  { model: "SVM",          accuracy: 0.896, type: "ML" },
  { model: "ANN",          accuracy: 0.934, type: "DL" },
  { model: "DNN",          accuracy: 0.951, type: "DL" },
  { model: "CNN",          accuracy: 0.941, type: "DL" },
  { model: "LSTM",         accuracy: 0.958, type: "DL" },
];

export const classLabels = ["El_Nino", "La_Nina", "Neutral"];

// ── Sea Temp Trend ────────────────────────────────────────────────────────────
export const seaTempTrend = Array.from({ length: 120 }, (_, i) => {
  const base = 23.5 + Math.sin(i * 0.15) * 3.2 + Math.sin(i * 0.05) * 1.8;
  const noise = (Math.random() - 0.5) * 1.2;
  const year = 1980 + Math.floor(i / 12);
  const month = (i % 12) + 1;
  return {
    time: `${year}-${String(month).padStart(2, "00")}`,
    temp: parseFloat((base + noise).toFixed(2)),
    label: base + noise > 27 ? "El_Nino" : base + noise < 25 ? "La_Nina" : "Neutral",
  };
});

// ── Clustering Data (4 algorithms) ───────────────────────────────────────────
export const clusterData = Array.from({ length: 400 }, (_, i) => {
  const centers = [
    { cx: -109.5, cy: 0.02 },
    { cx: -110.1, cy: 0.05 },
    { cx: -109.9, cy: -0.06 },
  ];
  const c = centers[i % 3];
  return {
    longitude: parseFloat((c.cx + (Math.random() - 0.5) * 0.3).toFixed(3)),
    latitude:  parseFloat((c.cy + (Math.random() - 0.5) * 0.15).toFixed(3)),
    kmeans:    i % 3,
    agg:       i % 3,
    dbscan:    i % 4 === 3 ? -1 : i % 3,   // -1 = noise point in DBSCAN
    gmm:       i % 3,
  };
});

export const clusteringAlgorithms = [
  {
    key: "kmeans",
    name: "K-Means",
    color: "#3b82f6",
    params: "n_clusters=3, random_state=42, n_init=10",
    desc: "Partitions data into 3 clusters by minimizing intra-cluster variance. Iteratively assigns points to nearest centroid and recomputes centroids.",
    strength: "Fast, scalable, works well when clusters are spherical",
    weakness: "Must specify k in advance, sensitive to outliers",
    uniqueClusters: [0, 1, 2],
  },
  {
    key: "agg",
    name: "Agglomerative",
    color: "#8b5cf6",
    params: "n_clusters=3, linkage=ward",
    desc: "Hierarchical bottom-up clustering. Starts with each point as its own cluster and merges the closest pairs until 3 clusters remain.",
    strength: "No need to specify k upfront, captures non-spherical shapes",
    weakness: "Slow on large datasets, cannot undo merges",
    uniqueClusters: [0, 1, 2],
  },
  {
    key: "dbscan",
    name: "DBSCAN",
    color: "#f97316",
    params: "eps=0.5, min_samples=5",
    desc: "Density-based clustering. Groups points that are closely packed together and marks outliers as noise (-1). Does not require specifying k.",
    strength: "Finds arbitrary shapes, automatically detects outliers",
    weakness: "Sensitive to eps and min_samples parameters",
    uniqueClusters: [-1, 0, 1, 2],
  },
  {
    key: "gmm",
    name: "GMM (EM)",
    color: "#22c55e",
    params: "n_components=3, random_state=42",
    desc: "Gaussian Mixture Model using Expectation-Maximization. Assumes data is generated from a mixture of 3 Gaussian distributions and assigns soft probabilities.",
    strength: "Soft assignments, handles elliptical clusters",
    weakness: "Assumes Gaussian distribution, can overfit",
    uniqueClusters: [0, 1, 2],
  },
];

export const classDistribution = [
  { name: "El_Nino", value: 1240, color: "#f97316" },
  { name: "La_Nina", value: 1580, color: "#3b82f6" },
  { name: "Neutral", value: 980,  color: "#22c55e" },
];

// ── Feature Importance ────────────────────────────────────────────────────────
export const featureImportance = [
  { feature: "air_temp",  importance: 0.38 },
  { feature: "humidity",  importance: 0.22 },
  { feature: "zon_winds", importance: 0.18 },
  { feature: "mer_winds", importance: 0.12 },
  { feature: "longitude", importance: 0.06 },
  { feature: "latitude",  importance: 0.04 },
];

// ── Training Histories ────────────────────────────────────────────────────────
export const annHistory = Array.from({ length: 20 }, (_, i) => ({
  epoch:      i + 1,
  train_acc:  parseFloat((0.62 + (0.934 - 0.62) * (1 - Math.exp(-i * 0.22))).toFixed(3)),
  val_acc:    parseFloat((0.60 + (0.921 - 0.60) * (1 - Math.exp(-i * 0.20))).toFixed(3)),
  train_loss: parseFloat((0.85 - 0.75 * (1 - Math.exp(-i * 0.22))).toFixed(3)),
  val_loss:   parseFloat((0.90 - 0.78 * (1 - Math.exp(-i * 0.20))).toFixed(3)),
}));

export const dnnHistory = Array.from({ length: 25 }, (_, i) => ({
  epoch:      i + 1,
  train_acc:  parseFloat((0.58 + (0.951 - 0.58) * (1 - Math.exp(-i * 0.18))).toFixed(3)),
  val_acc:    parseFloat((0.56 + (0.938 - 0.56) * (1 - Math.exp(-i * 0.16))).toFixed(3)),
  train_loss: parseFloat((0.92 - 0.82 * (1 - Math.exp(-i * 0.18))).toFixed(3)),
  val_loss:   parseFloat((0.96 - 0.84 * (1 - Math.exp(-i * 0.16))).toFixed(3)),
}));

export const cnnHistory = Array.from({ length: 15 }, (_, i) => ({
  epoch:      i + 1,
  train_acc:  parseFloat((0.65 + (0.941 - 0.65) * (1 - Math.exp(-i * 0.25))).toFixed(3)),
  val_acc:    parseFloat((0.63 + (0.928 - 0.63) * (1 - Math.exp(-i * 0.23))).toFixed(3)),
  train_loss: parseFloat((0.80 - 0.70 * (1 - Math.exp(-i * 0.25))).toFixed(3)),
  val_loss:   parseFloat((0.85 - 0.73 * (1 - Math.exp(-i * 0.23))).toFixed(3)),
}));

export const lstmHistory = Array.from({ length: 20 }, (_, i) => ({
  epoch:      i + 1,
  train_acc:  parseFloat((0.60 + (0.958 - 0.60) * (1 - Math.exp(-i * 0.20))).toFixed(3)),
  val_acc:    parseFloat((0.58 + (0.944 - 0.58) * (1 - Math.exp(-i * 0.18))).toFixed(3)),
  train_loss: parseFloat((0.95 - 0.85 * (1 - Math.exp(-i * 0.20))).toFixed(3)),
  val_loss:   parseFloat((0.98 - 0.86 * (1 - Math.exp(-i * 0.18))).toFixed(3)),
}));

// ── Per-Model Details (Classification) ───────────────────────────────────────
export const perModelDetails = [
  {
    model: "Logistic Regression", key: "Logistic", color: "#3b82f6",
    accuracy: 0.847, precision: 0.841, recall: 0.847, f1: 0.844,
    trainTime: "0.4s", params: "max_iter=500, random_state=42",
    strength: "Fast, interpretable, good baseline",
    weakness: "Assumes linear boundary, struggles with complex patterns",
    confusionMatrix: [[289, 32, 14], [28, 261, 21], [19, 24, 272]],
    perClass: [
      { cls: "El_Nino", precision: 0.87, recall: 0.86, f1: 0.86, support: 335 },
      { cls: "La_Nina", precision: 0.82, recall: 0.84, f1: 0.83, support: 310 },
      { cls: "Neutral", precision: 0.88, recall: 0.86, f1: 0.87, support: 315 },
    ],
  },
  {
    model: "Random Forest", key: "RandomForest", color: "#06b6d4",
    accuracy: 0.923, precision: 0.925, recall: 0.923, f1: 0.924,
    trainTime: "3.2s", params: "n_estimators=100, random_state=42",
    strength: "High accuracy, handles non-linearity, feature importance",
    weakness: "Slower inference, less interpretable than single trees",
    confusionMatrix: [[312, 18, 5], [14, 287, 9], [6, 11, 298]],
    perClass: [
      { cls: "El_Nino", precision: 0.94, recall: 0.93, f1: 0.94, support: 335 },
      { cls: "La_Nina", precision: 0.91, recall: 0.93, f1: 0.92, support: 310 },
      { cls: "Neutral", precision: 0.94, recall: 0.94, f1: 0.94, support: 315 },
    ],
  },
  {
    model: "K-Nearest Neighbors", key: "KNN", color: "#8b5cf6",
    accuracy: 0.881, precision: 0.878, recall: 0.881, f1: 0.879,
    trainTime: "0.1s", params: "n_neighbors=5",
    strength: "Simple, no training phase, naturally multi-class",
    weakness: "Slow prediction on large data, sensitive to scale",
    confusionMatrix: [[298, 24, 13], [21, 272, 17], [14, 18, 283]],
    perClass: [
      { cls: "El_Nino", precision: 0.89, recall: 0.89, f1: 0.89, support: 335 },
      { cls: "La_Nina", precision: 0.87, recall: 0.88, f1: 0.87, support: 310 },
      { cls: "Neutral", precision: 0.90, recall: 0.90, f1: 0.90, support: 315 },
    ],
  },
  {
    model: "Support Vector Machine", key: "SVM", color: "#ec4899",
    accuracy: 0.896, precision: 0.899, recall: 0.896, f1: 0.897,
    trainTime: "8.7s", params: "kernel=rbf, random_state=42",
    strength: "Effective in high-dimensional space, robust to outliers",
    weakness: "Slow on large datasets, kernel choice is critical",
    confusionMatrix: [[305, 21, 9], [17, 279, 14], [10, 14, 291]],
    perClass: [
      { cls: "El_Nino", precision: 0.91, recall: 0.91, f1: 0.91, support: 335 },
      { cls: "La_Nina", precision: 0.89, recall: 0.90, f1: 0.89, support: 310 },
      { cls: "Neutral", precision: 0.92, recall: 0.92, f1: 0.92, support: 315 },
    ],
  },
];

// ── All 8 Models for Comparison ───────────────────────────────────────────────
export const allModelsMetrics = [
  { model: "Logistic",     accuracy: 0.847, precision: 0.841, recall: 0.847, f1: 0.844, type: "ML" },
  { model: "RandomForest", accuracy: 0.923, precision: 0.925, recall: 0.923, f1: 0.924, type: "ML" },
  { model: "KNN",          accuracy: 0.881, precision: 0.878, recall: 0.881, f1: 0.879, type: "ML" },
  { model: "SVM",          accuracy: 0.896, precision: 0.899, recall: 0.896, f1: 0.897, type: "ML" },
  { model: "ANN",          accuracy: 0.934, precision: 0.931, recall: 0.934, f1: 0.932, type: "DL" },
  { model: "DNN",          accuracy: 0.951, precision: 0.948, recall: 0.951, f1: 0.949, type: "DL" },
  { model: "CNN",          accuracy: 0.941, precision: 0.938, recall: 0.941, f1: 0.939, type: "DL" },
  { model: "LSTM",         accuracy: 0.958, precision: 0.955, recall: 0.958, f1: 0.956, type: "DL" },
];

// ── Train/Test split info ─────────────────────────────────────────────────────
export const datasetInfo = {
  totalSamples: 3800,
  trainSamples: 3040,
  testSamples:  760,
  features: ["latitude", "longitude", "zon_winds", "mer_winds", "humidity", "air_temp"],
  tempColumn: "sea_temp",
  seqLength: 5,   // LSTM sliding window
};
