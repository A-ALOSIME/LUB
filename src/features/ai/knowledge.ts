import knowledgeSources from "./knowledge.json";
export const publicKnowledge=knowledgeSources;
export type KnowledgeSource=(typeof knowledgeSources)[number];
