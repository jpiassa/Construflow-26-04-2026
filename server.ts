import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '50mb' }));
  app.use(express.urlencoded({ limit: '50mb', extended: true }));

  // In-memory storage (resets on server restart)
  // In a production app, this would be a database like Firestore
  let colaboradores = [
    { id: '1', codigo: '123456', nome: 'Carlos Lima', cargo: 'Engenheiro Civil', status: 'Ativo', empresa: 'Evolution Empreendimentos', createdAt: new Date().toISOString() },
    { id: '2', codigo: '', nome: 'Ricardo Melo', cargo: 'Encarregado de Obras', status: 'Ativo', empresa: 'Construtora Alfa Ltda', createdAt: new Date().toISOString() },
    { id: '3', codigo: '654321', nome: 'Ana Souza', cargo: 'Engenheira Civil', status: 'Ativo', empresa: 'Evolution Empreendimentos', createdAt: new Date().toISOString() },
    { id: '4', codigo: '999888', nome: 'Patrícia Rocha', cargo: 'Arquiteta', status: 'Ativo', empresa: 'Evolution Empreendimentos', createdAt: new Date().toISOString() },
  ];

  let empresas = [
    { 
      id: '1', 
      razao: 'Evolution Empreendimentos Imobiliários', 
      fantasia: 'Evolution Empreendimentos', 
      cnpj: '00.000.000/0001-00', 
      ramo: 'Construção Civil', 
      responsavel: 'Juliano Piassa', 
      ativo: true, 
      score: 9.5, 
      colaboradores: ['1', '3'], 
      createdAt: new Date().toISOString(),
      logradouro: 'AV. BRASIL',
      numero: '1234',
      cidade: 'MARINGÁ',
      tel1: '(44) 99999-9999'
    },
    { 
      id: '2', 
      razao: 'Construtora Alfa Ltda', 
      fantasia: 'Alfa Construções', 
      cnpj: '11.111.111/0001-11', 
      ramo: 'Construção Civil', 
      responsavel: 'Ricardo Melo', 
      ativo: true, 
      score: 8.0, 
      colaboradores: ['2'], 
      createdAt: new Date().toISOString(),
      logradouro: 'RUA SÃO PAULO',
      numero: '500',
      cidade: 'CURITIBA',
      tel1: '(41) 88888-8888'
    },
  ];

  let obras = [
    { 
      id: '1', 
      codigo: '003', 
      nome: 'PIASSA FAMILY', 
      cidade: 'Maringá', 
      status: 'Planejada', 
      progresso: 0, 
      responsavel: 'Carlos Lima', 
      createdAt: new Date().toISOString(), 
      cep: '87030-450', 
      logradouro: 'RUA DAS AMEIXAS', 
      bairro: 'Vila Morangueira', 
      numero: '100', 
      estado: 'PR', 
      pais: 'Brasil',
      cno: '12.345.67890-12',
      etapa: 'FUNDAÇÃO',
      dataInicio: '2026-01-10',
      previsaoEncerramento: '2026-12-30',
      dias: 34,
      situacao: 'EM DIA',
      foto: 'https://picsum.photos/seed/piassa/800/600',
      funcionariosVinculados: ['1', '2', '3']
    },
    { 
      id: '2', 
      codigo: '12.345.6', 
      nome: 'Residencial Torre Âncora', 
      cidade: 'Maringá', 
      status: 'Em Execução', 
      progresso: 84, 
      responsavel: 'Carlos Lima', 
      createdAt: new Date().toISOString(), 
      cep: '87013-000', 
      logradouro: 'RUAS DAS CAMÉLIAS', 
      bairro: 'Centro', 
      numero: '1000', 
      estado: 'PR', 
      pais: 'Brasil',
      cno: '12.345.67890-12',
      etapa: 'ALVENARIA',
      dataInicio: '2025-02-15',
      previsaoEncerramento: '2025-11-20',
      dias: 76,
      situacao: 'EM ATRASO',
      foto: 'https://picsum.photos/seed/ancora/800/600',
      funcionariosVinculados: ['1', '2', '3', '4', '5', '6', '7', '8']
    },
    { 
      id: '3', 
      codigo: '23.456.7', 
      nome: 'Centro Comercial Novo Mundo', 
      cidade: 'Sarandi', 
      status: 'Em Execução', 
      progresso: 61, 
      responsavel: 'Ana Souza', 
      createdAt: new Date().toISOString(), 
      cep: '87111-000', 
      logradouro: 'RUAS DAS FLORES', 
      bairro: 'Centro', 
      numero: '500', 
      estado: 'PR', 
      pais: 'Brasil',
      cno: '23.456.78901-23',
      etapa: 'REVESTIMENTO INTERNO',
      dataInicio: '2025-07-15',
      previsaoEncerramento: '2026-03-10',
      dias: 45,
      situacao: 'EM DIA',
      foto: 'https://picsum.photos/seed/novomundo/800/600',
      funcionariosVinculados: ['4', '5', '6', '7', '8', '9', '10']
    },
  ];

  // API Routes - Empresas
  app.get("/api/empresas", (req, res) => {
    res.json(empresas);
  });

  app.post("/api/empresas", (req, res) => {
    const newEmpresa = { ...req.body, id: Math.random().toString(36).substr(2, 9), createdAt: new Date().toISOString() };
    empresas.push(newEmpresa);
    res.status(201).json(newEmpresa);
  });

  app.put("/api/empresas/:id", (req, res) => {
    const { id } = req.params;
    empresas = empresas.map(e => e.id === id ? { ...e, ...req.body } : e);
    res.json(empresas.find(e => e.id === id));
  });

  app.delete("/api/empresas/:id", (req, res) => {
    const { id } = req.params;
    empresas = empresas.filter(e => e.id !== id);
    res.status(204).send();
  });

  // API Routes - Colaboradores
  app.get("/api/colaboradores", (req, res) => {
    res.json(colaboradores);
  });

  app.post("/api/colaboradores", (req, res) => {
    const newColaborador = { ...req.body, id: Math.random().toString(36).substr(2, 9), createdAt: new Date().toISOString() };
    colaboradores.push(newColaborador);
    res.status(201).json(newColaborador);
  });

  app.put("/api/colaboradores/:id", (req, res) => {
    const { id } = req.params;
    colaboradores = colaboradores.map(c => c.id === id ? { ...c, ...req.body } : c);
    res.json(colaboradores.find(c => c.id === id));
  });

  app.delete("/api/colaboradores/:id", (req, res) => {
    const { id } = req.params;
    colaboradores = colaboradores.filter(c => c.id !== id);
    res.status(204).send();
  });

  // API Routes - Obras
  app.get("/api/obras", (req, res) => {
    res.json(obras);
  });

  app.post("/api/obras", (req, res) => {
    const newObra = { ...req.body, id: Math.random().toString(36).substr(2, 9), createdAt: new Date().toISOString() };
    obras.push(newObra);
    res.status(201).json(newObra);
  });

  app.put("/api/obras/:id", (req, res) => {
    const { id } = req.params;
    obras = obras.map(o => o.id === id ? { ...o, ...req.body } : o);
    res.json(obras.find(o => o.id === id));
  });

  app.delete("/api/obras/:id", (req, res) => {
    const { id } = req.params;
    obras = obras.filter(o => o.id !== id);
    res.status(204).send();
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
