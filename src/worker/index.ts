import handler from "vinext/server/fetch-handler";

// Durable Object classes must be exported from the Worker's main module.
export { GameSheet } from "./GameSheet.js";

export default handler;
