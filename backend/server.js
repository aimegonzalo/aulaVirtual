require("dotenv").config();
const express = require("express");
const conectarDB = require("./src/config/db");

const app = express();
app.use(express.json());

app.use("/api/materias", require("./src/routes/materias"));
app.use("/api/carreras", require("./src/routes/carreras"));

conectarDB();

app.listen(3000, () => console.log("Servidor en http://localhost:3000"));