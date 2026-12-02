const express = require('express');
const cors = require('cors');
const { createClient } = require('@supabase/supabase-js');

const app = express();
app.use(cors());
app.use(express.json());

// Substitua pelos seus valores do Supabase
const supabaseUrl = process.env.SUPABASE_URL || 'https://mbhfsvjbxircglqtqfei.supabase.co';
const supabaseKey = process.env.SUPABASE_KEY || 'sb_publishable_5L36e9rj0MjcJ7cdmNynPA_YZZHn7fA';
const supabase = createClient(supabaseUrl, supabaseKey);

app.get('/', (req, res) => {
  res.json({ ok: true, recurso: '/tarefas' });
});

// READ - Listar tarefas
app.get('/tarefas', async (req, res) => {
  const { data, error } = await supabase
    .from('tarefas')
    .select('*')
    .order('id', { ascending: true });

  if (error) return res.status(400).json({ erro: error.message });
  res.json(data);
});

// CREATE - Criar tarefa
app.post('/tarefas', async (req, res) => {
  const { titulo } = req.body;
  if (!titulo || !titulo.trim()) {
    return res.status(400).json({ erro: 'O título da tarefa é obrigatório.' });
  }

  const { data, error } = await supabase
    .from('tarefas')
    .insert([{ titulo: titulo.trim(), concluida: false }])
    .select();

  if (error) return res.status(400).json({ erro: error.message });
  res.status(201).json(data[0]);
});

// UPDATE - Editar título ou marcar como concluída
app.put('/tarefas/:id', async (req, res) => {
  const { id } = req.params;
  const { titulo, concluida } = req.body;

  const camposAtualizados = {};
  if (typeof titulo === 'string') camposAtualizados.titulo = titulo.trim();
  if (typeof concluida === 'boolean') camposAtualizados.concluida = concluida;

  const { data, error } = await supabase
    .from('tarefas')
    .update(camposAtualizados)
    .eq('id', id)
    .select();

  if (error) return res.status(400).json({ erro: error.message });
  res.json(data[0]);
});

// DELETE - Excluir tarefa
app.delete('/tarefas/:id', async (req, res) => {
  const { id } = req.params;
  const { error } = await supabase.from('tarefas').delete().eq('id', id);

  if (error) return res.status(400).json({ erro: error.message });
  res.status(204).send();
});

module.exports = app;
