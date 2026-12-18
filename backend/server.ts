import "dotenv/config";
import cors from "cors";
import express from "express";
import conectarDB from "./src/config/db";
import authRouter from "./src/routes/auth";
import carrerasRouter from "./src/routes/carreras";
import comisionesRouter from "./src/routes/comisiones";
import dashboardRouter from "./src/routes/dashboard";
import inscripcionesRouter from "./src/routes/inscripciones";
import materiasRouter from "./src/routes/materias";
import usuariosRouter from "./src/routes/usuarios";

const app = express();
app.use(cors());
app.use(express.json());

app.use("/api/auth", authRouter);
app.use("/api/dashboard", dashboardRouter);
app.use("/api/materias", materiasRouter);
app.use("/api/carreras", carrerasRouter);
app.use("/api/comisiones", comisionesRouter);
app.use("/api/inscripciones", inscripcionesRouter);
app.use("/api/usuarios", usuariosRouter);

conectarDB();

app.listen(3000, () => console.log("Servidor en http://localhost:3000"));
