const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");
// Substitua por server.js completo enviado no chat
/******************************************************************
 * SISTEMA DE ATENDIMENTO — BACKEND COMPLETO
 * Professor pediu:
 * - Node.js + MySQL
 * - Senhas SP / SG / SE
 * - Numeração YYMMDD-PPSQ
 * - Alternância: SP → (SE/SG) → SP → ...
 * - Horário 07:00–17:00
 * - Descarte de 5%
 * - Relatórios
 ******************************************************************/

require('dotenv').config();
const express = require('express');
const mysql = require('mysql2/promise');
const bodyParser = require('body-parser');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(bodyParser.json());
app.use(express.static('public'));

/* CONFIGURAÇÃO DO BANCO */
const DB = {
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  user: process.env.DB_USER,
  password: process.env.DB_PASS,
  database: process.env.DB_NAME
};

let pool;

/* CONECTA AO MYSQL E CRIA AS TABELAS */
async function initDB() {
  try {
    pool = mysql.createPool(DB);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS tickets (
        id BIGINT PRIMARY KEY AUTO_INCREMENT,
        external_id VARCHAR(50),
        type CHAR(2),
        seq INT,
        date DATE,
        time_created DATETIME,
        status ENUM('pending','called','attended','discarded'),
        called_at DATETIME,
        attended_at DATETIME,
        guiche VARCHAR(20),
        tm_seconds INT
      );
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS calls_history (
        id BIGINT PRIMARY KEY AUTO_INCREMENT,
        ticket_id BIGINT,
        called_at DATETIME,
        guiche VARCHAR(20)
      );
    `);

    console.log("Banco conectado e tabelas OK.");
  } catch (err) {
    console.error("Erro ao iniciar o banco:", err);
  }
}
/******************************************************************
 * PARTE 2 — FUNÇÕES ESSENCIAIS DO SISTEMA
 ******************************************************************/

// Guarda o último tipo chamado (para alternância)
let lastCalledType = null;

// Função para preencher zeros à esquerda
function pad(num, size) {
  return num.toString().padStart(size, '0');
}

// Gera número no formato: YYMMDD-PPSQ
async function gerarNumero(type) {
  const now = new Date();
  const yy = now.getFullYear() % 100;
  const mm = pad(now.getMonth() + 1, 2);
  const dd = pad(now.getDate(), 2);

  // data completa formato MySQL
  const dateStr = `${now.getFullYear()}-${mm}-${dd}`;

  // pega sequência atual
  const [rows] = await pool.query(
    "SELECT MAX(seq) AS max FROM tickets WHERE type=? AND date=?",
    [type, dateStr]
  );

  const seq = (rows[0].max || 0) + 1;

  // monta PPSQ
  const PPSQ = `${type}${pad(seq, 2)}`;

  // monta YYMMDD-PPSQ
  const external_id = `${pad(yy,2)}${mm}${dd}-${PPSQ}`;

  return { external_id, seq, dateStr };
}

// Verifica se estamos dentro do horário (07h às 17h)
function dentroHorario() {
  const h = new Date().getHours();
  return h >= 7 && h < 17;
}

// Alternância SP → (SE/SG) → SP
async function pegarProximaSenha() {
  const [pendentes] = await pool.query(
    "SELECT * FROM tickets WHERE status='pending' ORDER BY time_created ASC"
  );

  if (pendentes.length === 0) return null;

  const SP = pendentes.filter(t => t.type === "SP");
  const SE = pendentes.filter(t => t.type === "SE");
  const SG = pendentes.filter(t => t.type === "SG");

  // PRIMEIRA CHAMADA DO DIA → SP primeiro
  if (!lastCalledType) {
    if (SP.length > 0) return SP[0];
    if (SE.length > 0) return SE[0];
    if (SG.length > 0) return SG[0];
    return null;
  }

  // alternância:
  // se última foi SP → chamar agora SE/SG
  if (lastCalledType === "SP") {
    if (SE.length > 0) return SE[0];
    if (SG.length > 0) return SG[0];
    if (SP.length > 0) return SP[0];
    return null;
  }

  // se última foi SE ou SG → volta pra SP
  if (lastCalledType === "SE" || lastCalledType === "SG") {
    if (SP.length > 0) return SP[0];
    if (SE.length > 0) return SE[0];
    if (SG.length > 0) return SG[0];
    return null;
  }

  return null;
}
/******************************************************************
 * PARTE 3 — ENDPOINT PARA EMITIR SENHAS
 ******************************************************************/

// POST /api/emit  { type: "SP" | "SG" | "SE" }
app.post("/api/emit", async (req, res) => {
  try {
    const { type } = req.body;

    // Tipos permitidos
    const permitidos = ["SP", "SG", "SE"];
    if (!permitidos.includes(type)) {
      return res.status(400).json({ error: "Tipo de senha inválido." });
    }

    // Gera numeração (YYMMDD-PPSQ)
    const { external_id, seq, dateStr } = await gerarNumero(type);

    const agora = new Date();

    // 5% de descarte automático
    const seraDescartada = Math.random() < 0.05;  
    const status = seraDescartada ? "discarded" : "pending";

    // Salva no MySQL
    await pool.query(
      `INSERT INTO tickets 
      (external_id, type, seq, date, time_created, status)
      VALUES (?,?,?,?,?,?)`,
      [
        external_id,
        type,
        seq,
        dateStr,
        agora,
        status
      ]
    );

    return res.json({
      external_id,
      type,
      seq,
      status
    });

  } catch (err) {
    console.error("Erro ao emitir:", err);
    res.status(500).json({ error: "Erro interno ao emitir senha." });
  }
});
/******************************************************************
 * PARTE 4 — ENDPOINT PARA CHAMAR A PRÓXIMA SENHA
 ******************************************************************/

// POST /api/call { guiche: "G1" }
app.post("/api/call", async (req, res) => {
  try {
    const { guiche } = req.body;

    if (!guiche || guiche.trim() === "") {
      return res.status(400).json({ error: "Informe o guichê." });
    }

    // Verificar horário (07h às 17h)
    if (!dentroHorario()) {
      return res.status(403).json({
        error: "Chamadas só podem ocorrer entre 07h e 17h."
      });
    }

    // Pega próxima senha baseada na alternância oficial
    const ticket = await pegarProximaSenha();

    if (!ticket) {
      return res.json({ message: "Nenhuma senha pendente no momento." });
    }

    const agora = new Date();

    // Atualiza a senha no banco como "chamada"
    await pool.query(
      `UPDATE tickets 
       SET status='called', called_at=?, guiche=?
       WHERE id=?`,
      [agora, guiche, ticket.id]
    );

    // registra histórico
    await pool.query(
      `INSERT INTO calls_history (ticket_id, called_at, guiche)
       VALUES (?,?,?)`,
      [ticket.id, agora, guiche]
    );

    // salva último tipo chamado (para alternância)
    lastCalledType = ticket.type;

    return res.json({
      external_id: ticket.external_id,
      type: ticket.type,
      guiche,
      called_at: agora
    });

  } catch (err) {
    console.error("Erro ao chamar:", err);
    res.status(500).json({ error: "Erro interno ao chamar senha." });
  }
});
/******************************************************************
 * PARTE 5 — FINALIZAR ATENDIMENTO + CÁLCULO DO TM
 ******************************************************************/

// POST /api/attend { external_id: "240310-SP01" }
app.post("/api/attend", async (req, res) => {
  try {
    const { external_id } = req.body;

    if (!external_id) {
      return res.status(400).json({ error: "Informe o número da senha." });
    }

    // Busca a senha
    const [rows] = await pool.query(
      "SELECT * FROM tickets WHERE external_id=?",
      [external_id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: "Senha não encontrada." });
    }

    const ticket = rows[0];

    if (ticket.status !== "called") {
      return res.status(400).json({
        error: "Só é possível finalizar senhas que já foram chamadas."
      });
    }

    const agora = new Date();
    const chamada = new Date(ticket.called_at);

    // TM = diferença entre chamada e atendimento (segundos)
    const tm = Math.floor((agora - chamada) / 1000);

    // Atualiza o registro
    await pool.query(
      `UPDATE tickets 
       SET status='attended', attended_at=?, tm_seconds=?
       WHERE id=?`,
      [agora, tm, ticket.id]
    );

    return res.json({
      message: "Atendimento concluído.",
      external_id,
      tm_seconds: tm
    });

  } catch (err) {
    console.error("Erro ao finalizar atendimento:", err);
    res.status(500).json({ error: "Erro interno ao finalizar atendimento." });
  }
});
/******************************************************************
 * PARTE 6 — FILA ATUAL + ÚLTIMAS 5 CHAMADAS
 ******************************************************************/

// GET /api/queue — lista todas pendentes em ordem
app.get("/api/queue", async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT external_id, type 
       FROM tickets 
       WHERE status='pending'
       ORDER BY time_created ASC`
    );

    res.json(rows);
  } catch (err) {
    console.error("Erro ao listar fila:", err);
    res.status(500).json({ error: "Erro ao obter fila." });
  }
});

// GET /api/last5 — últimas 5 chamadas
app.get("/api/last5", async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT t.external_id, t.type, c.guiche, c.called_at 
       FROM calls_history c
       JOIN tickets t ON t.id = c.ticket_id
       ORDER BY c.called_at DESC
       LIMIT 5`
    );

    res.json(rows);
  } catch (err) {
    console.error("Erro ao obter últimas chamadas:", err);
    res.status(500).json({ error: "Erro ao obter últimas chamadas." });
  }
});
/******************************************************************
 * PARTE 7 — RELATÓRIOS DIÁRIO E MENSAL
 ******************************************************************/

// GET /api/reports/daily?date=YYYY-MM-DD
app.get("/api/reports/daily", async (req, res) => {
  try {
    const { date } = req.query;

    if (!date) {
      return res.status(400).json({ error: "Informe a data." });
    }

    const [rows] = await pool.query(
      `SELECT 
        type,
        COUNT(*) AS total,
        SUM(status='called') AS chamadas,
        SUM(status='attended') AS atendidas,
        SUM(status='pending') AS pendentes,
        SUM(status='discarded') AS descartadas,
        AVG(tm_seconds) AS tm_medio
       FROM tickets
       WHERE date = ?
       GROUP BY type`,
      [date]
    );

    res.json(rows);
  } catch (err) {
    console.error("Erro ao gerar relatório diário:", err);
    res.status(500).json({ error: "Erro ao gerar relatório diário." });
  }
});

// GET /api/reports/monthly?year=2025&month=03
app.get("/api/reports/monthly", async (req, res) => {
  try {
    const { year, month } = req.query;

    if (!year || !month) {
      return res.status(400).json({ error: "Informe ano e mês." });
    }

    const ym = `${year}-${month.toString().padStart(2, "0")}`;

    const [rows] = await pool.query(
      `SELECT 
        type,
        COUNT(*) AS total,
        SUM(status='called') AS chamadas,
        SUM(status='attended') AS atendidas,
        SUM(status='pending') AS pendentes,
        SUM(status='discarded') AS descartadas,
        AVG(tm_seconds) AS tm_medio
       FROM tickets
       WHERE DATE_FORMAT(date, '%Y-%m') = ?
       GROUP BY type`,
      [ym]
    );

    res.json(rows);
  } catch (err) {
    console.error("Erro ao gerar relatório mensal:", err);
    res.status(500).json({ error: "Erro ao gerar relatório mensal." });
  }
});
/******************************************************************
 * PARTE 8 — INICIAR SERVIDOR
 ******************************************************************/

async function start() {
  await initDB(); // conecta ao banco e cria tabelas
  app.listen(3000, () => {
    console.log("Servidor rodando em http://localhost:3000");
  });

  
}

start();

// LOGIN
app.post("/api/login", async (req, res) => {
    const { email, senha } = req.body;

    const [rows] = await pool.query(
        "SELECT * FROM usuarios WHERE email=? LIMIT 1",
        [email]
    );

    if(rows.length === 0){
        return res.status(401).json({ erro:"Usuário não encontrado" });
    }

    const user = rows[0];
    const ok = await bcrypt.compare(senha, user.senha_hash);

    if(!ok){
        return res.status(401).json({ erro:"Senha incorreta" });
    }

    const token = jwt.sign(
        { id:user.id, tipo:user.tipo },
        process.env.JWT_SECRET || "segredo",
        { expiresIn:"8h" }
    );

    res.json({ mensagem:"Login OK", token });
});
