function manejarError(error, res) {
  if (error.name === "ValidationError") {
    return res.status(400).json({ error: error.message });
  }
  if (error.code === 11000) {
    return res.status(409).json({ error: "Ya existe un registro con ese valor" });
  }
  console.error(error);
  return res.status(500).json({ error: "Error del servidor" });
}

module.exports = manejarError;