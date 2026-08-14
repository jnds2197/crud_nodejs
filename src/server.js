import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import { pool } from "./db.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT;

app.use(cors());
app.use(express.json());

app.post("/", async (req, res) => {
    try {
        const { nome, email } = req.body;
        const [result] = await pool.query("INSERT INTO usuarios (nome, email) VALUES (?, ?)", [nome, email]);
        res.json({ id: result.insertId, nome, email });
    } catch (e) {
        res.status(500).json({ error: "Falha ao criar usuário" });
    }
});

app.get("/", async (req, res) => {
    try {
        const [rows] = await pool.query("SELECT * FROM usuarios");
        res.json(rows);
    } catch (e) {
        res.status(500).json({ error: "Falha ao buscar usuários" });
    }
});

app.put("/:id", async (req, res) => {
    try {
        const { id } = req.params;
        const { nome, email } = req.body;
        const [result] = await pool.query("UPDATE usuarios SET nome = COALESCE(?, nome), email = COALESCE(?, email) WHERE id = ?", [nome || null, email || null, id || null]);
        if (!result.affectedRows) {
            return res.status(404).json({ error: "Usuário não encontrado" });
        }
        res.json({ mensagem: "Usuário atualizado com sucesso" });
    } catch (e) {
        res.status(500).json({ error: "Falha ao atualizar usuário" });
    }
});

app.delete("/:id", async (req, res) => {
    try {
        const { id } = req.params;
        const [result] = await pool.query("DELETE FROM usuarios WHERE id = ?", [id]);
        if (!result.affectedRows) {
            return res.status(404).json({ error: "Usuário não encontrado" });
        }
        res.json({ mensagem: "Usuário excluído com sucesso" });
    } catch (e) {
        res.status(500).json({ error: "Falha ao excluir usuário" });
    }
});

app.listen(PORT, () => {
    console.log(`Servidor está rodando na porta ${PORT}`);
});