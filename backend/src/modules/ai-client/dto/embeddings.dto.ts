export type EmbeddingsRequest = {
  texts: string[];
};

export type EmbeddingsResponse = {
  model: string;
  dimension: number;
  embeddings: number[][];
};
