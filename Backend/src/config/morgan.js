// src/config/morgan.js
import morgan from "morgan";
import { env } from "./env.js";
import logger from "./logger.js";

// Pipe morgan HTTP logs through winston
const stream = {
  write: (message) => logger.http(message.trim()),
};

const morganproxy = morgan(env.NODE_ENV === "production" ? "combined" : "dev", {
  stream,
});

export default morganproxy;
