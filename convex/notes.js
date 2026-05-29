import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

export const AddNotes = mutation({
  args: {
    fileId: v.string(),
    notes: v.any(),
    createdBy: v.string(),
  },
  handler: async (ctx, args) => {
    const record = await ctx.db
      .query("notes")
      .filter((q) => q.eq(q.field("fileId"), args.fileId))
      .collect();

    if (record?.length == 0) {
      // insert record
      await ctx.db.insert("notes", {
        fileId: args.fileId,
        notes: args.notes,
        createdBy: args.createdBy,
      });
    } else {
      await ctx.db.patch(record[0]._id, { notes: args.notes });
    }
  },
});

export const GetNotes = query({
  args: {
    fileId: v.string(),
  },
  handler: async (ctx, args) => {
    const result = await ctx.db
      .query("notes")
      .filter((q) => q.eq(q.field("fileId"), args.fileId))
      .collect();

    return result[0]?.notes;
  },
});

export const storeEmbedding = mutation({
  args: {
    fileId: v.string(),
    chunkIndex: v.number(),
    text: v.string(),
    embedding: v.array(v.number()),
    metadata: v.any(),
  },
  handler: async (ctx, args) => {
    await ctx.db.insert("documents", {
      embedding: args.embedding,
      text: args.text,
      metadata: {
        fileId: args.fileId,
        chunkIndex: args.chunkIndex,
        ...args.metadata,
      },
    });
  },
});

export const searchEmbeddings = query({
  args: {
    query: v.array(v.number()),
    fileId: v.string(),
    limit: v.number(),
  },
  handler: async (ctx, args) => {
    const results = await ctx.db
      .query("documents")
      .withSearchIndex("byEmbedding", (q) => q.search("embedding", args.query))
      .take(args.limit);

    // Filter by fileId
    return results.filter((doc) => doc.metadata.fileId === args.fileId);
  },
});