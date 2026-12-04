require("dotenv").config();
const express = require("express");
const conectarDB = require("./src/config/db");

const app = express();
app.use(express.json());

conectarDB();

app.listen(3000, () => console.log("Servidor en http://localhost:3000"));