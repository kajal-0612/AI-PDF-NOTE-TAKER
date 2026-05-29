import { action } from "./_generated/server.js";
import { v } from "convex/values";
import { api } from "./_generated/api.js";

// This action now expects embeddings to be generated on the client side
export const ingest = action({
  args: {
    splitText: v.array(v.string()),
    embeddings: v.array(v.array(v.number())),
    fileId: v.string(),
  },
  handler: async (ctx, args) => {
    // Store each chunk with its embedding
    for (let i = 0; i < args.splitText.length; i++) {
      await ctx.runMutation(api.notes.storeEmbedding, {
        fileId: args.fileId,
        chunkIndex: i,
        text: args.splitText[i],
        embedding: args.embeddings[i],
        metadata: {
          fileId: args.fileId,
          chunkIndex: i,
        },
      });
    }

    return "Completed";
  },
});

export const search = action({
  args: {
    queryEmbedding: v.array(v.number()),
    fileId: v.string()
  },
  handler: async (ctx, args) => {
    // Search in Convex database
    const results = await ctx.runQuery(api.notes.searchEmbeddings, {
      query: args.queryEmbedding,
      fileId: args.fileId,
      limit: 4,
    });

    return JSON.stringify(results);
  },
});