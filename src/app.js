import express from "express";
import morgan from "morgan";
import cors from "cors";
import swaggerUi from "swagger-ui-express";
import authSwaggerDocument from "../docs/swagger/auth.swagger.json" with { type: "json" };

import authRoutes from "./routes/auth.routes.js";
import uploadRoutes from "./routes/upload.routes.js";
import { notFoundHandler, errorHandler } from "./middleware/error.middleware.js";

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(morgan("dev"));


app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(authSwaggerDocument));
app.use("/uploads", express.static("uploads"));

app.use("/auth", authRoutes);
app.use("/upload", uploadRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
