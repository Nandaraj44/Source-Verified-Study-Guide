import { randomUUID } from "node:crypto";
import { Router, type IRouter } from "express";
import cookieParser from "cookie-parser";
import {
  GetWorkspaceResponse, CreateSourceBody, CreateSourceResponse,
  DeleteSourceParams, GenerateItemsParams, GenerateItemsResponse,
  UpdateItemParams, UpdateItemBody, UpdateItemResponse,
} from "@workspace/api-zod";
import { readWorkspace, changeWorkspace, type Source } from "../lib/study-store";
import { draftItems } from "../lib/study-ai";

const router: IRouter = Router();
if (!process.env.SESSION_SECRET) throw new Error("SESSION_SECRET is required");
router.use(cookieParser(process.env.SESSION_SECRET));
router.use((req, res, next) => {
  let owner = req.signedCookies.margin_workspace;
  if (typeof owner !== "string" || !/^[0-9a-f-]{36}$/.test(owner)) {
    owner = randomUUID();
    res.cookie("margin_workspace", owner, {
      httpOnly: true, signed: true, sameSite: "lax",
      secure: process.env.NODE_ENV === "production", maxAge: 365 * 86400000, path: "/",
    });
  }
  res.locals.owner = owner;
  res.setHeader("Cache-Control", "no-store");
  next();
});

router.get("/workspace", async (_req, res): Promise<void> => {
  res.json(GetWorkspaceResponse.parse(await readWorkspace(res.locals.owner)));
});

router.post("/sources", async (req, res): Promise<void> => {
  const body = CreateSourceBody.safeParse(req.body);
  if (!body.success || !body.data.title.trim() || body.data.content.trim().length < 40) {
    res.status(400).json({ error: "Add a title and at least 40 characters of notes." }); return;
  }
  const source: Source = { ...body.data, title: body.data.title.trim(), id: randomUUID(), concepts: [], createdAt: new Date().toISOString(), isExample: false };
  await changeWorkspace(res.locals.owner, w => { w.sources.unshift(source); });
  res.status(201).json(CreateSourceResponse.parse(source));
});

router.delete("/sources/:id", async (req, res): Promise<void> => {
  const { id } = DeleteSourceParams.parse(req.params);
  const found = await changeWorkspace(res.locals.owner, w => {
    const exists = w.sources.some(s => s.id === id);
    w.sources = w.sources.filter(s => s.id !== id);
    w.items = w.items.filter(i => i.sourceId !== id);
    return exists;
  });
  if (!found) { res.status(404).json({ error: "Source not found" }); return; }
  res.sendStatus(204);
});

const generating = new Set<string>();
const recentGenerations = new Map<string, number>();
router.post("/sources/:id/generate", async (req, res): Promise<void> => {
  const { id } = GenerateItemsParams.parse(req.params);
  const owner: string = res.locals.owner;
  const workspace = await readWorkspace(owner);
  const source = workspace.sources.find(s => s.id === id);
  if (!source) { res.status(404).json({ error: "Source not found" }); return; }
  if (generating.has(owner)) { res.status(409).json({ error: "Generation is already running. Please wait." }); return; }
  if (Date.now() - (recentGenerations.get(owner) ?? 0) < 10000) { res.status(429).json({ error: "Please wait a few seconds before generating again." }); return; }
  generating.add(owner);
  recentGenerations.set(owner, Date.now());
  try {
    const items = await draftItems(source);
    const added = await changeWorkspace(owner, w => {
      const current = w.sources.find(s => s.id === id);
      if (!current) return null;
      const existing = new Set(w.items.filter(i => i.sourceId === id).map(i => i.question.toLowerCase()));
      const unique = items.filter(i => !existing.has(i.question.toLowerCase()));
      w.items.unshift(...unique);
      current.concepts = [...new Set([...current.concepts, ...unique.map(i => i.concept)])];
      return unique;
    });
    if (!added) { res.status(404).json({ error: "Source was removed during generation." }); return; }
    res.json(GenerateItemsResponse.parse(added));
  } catch (err) {
    req.log.error({ err }, "Study draft generation failed");
    res.status(502).json({ error: "Draft generation failed. Please try again with detailed lecture notes. No unverified items were added." });
  } finally {
    generating.delete(owner);
    if (recentGenerations.size > 10000) recentGenerations.clear();
  }
});

router.patch("/items/:id", async (req, res): Promise<void> => {
  const { id } = UpdateItemParams.parse(req.params);
  const body = UpdateItemBody.safeParse(req.body);
  if (!body.success || (body.data.question !== undefined && !body.data.question.trim()) || (body.data.answer !== undefined && !body.data.answer.trim())) {
    res.status(400).json({ error: "Question and answer cannot be blank." }); return;
  }
  const item = await changeWorkspace(res.locals.owner, w => {
    const item = w.items.find(i => i.id === id);
    if (!item) return null;
    const edited = (body.data.question !== undefined && body.data.question !== item.question) || (body.data.answer !== undefined && body.data.answer !== item.answer);
    Object.assign(item, body.data);
    // An edit is always a new draft, even if a caller tries to approve simultaneously.
    if (edited) item.status = "pending";
    return item;
  });
  if (!item) { res.status(404).json({ error: "Study item not found" }); return; }
  res.json(UpdateItemResponse.parse(item));
});

export default router;
