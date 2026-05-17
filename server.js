const express = require('express');
const app = express();
app.use(express.json());
const db = { usuarios: [{ id: 1, nome: 'Ana', email: 'ana@ex.com', xp: 100, nivel: 1 }] };

// BUG: fat controller — validação + negócio + DB + resposta tudo junto
app.post('/usuarios/:id/completar-exercicio', async (req, res) => {
  try {
    // validação inline
    if (!req.params.id) return res.status(400).json({ erro: 'ID obrigatório' });
    if (!req.body.exercicioId) return res.status(400).json({ erro: 'exercicioId obrigatório' });
    if (!req.body.xpGanho || req.body.xpGanho < 0) return res.status(400).json({ erro: 'xpGanho inválido' });

    // lógica de negócio inline
    const usuario = db.usuarios.find(u => u.id === +req.params.id);
    if (!usuario) return res.status(404).json({ erro: 'Usuário não encontrado' });

    usuario.xp += req.body.xpGanho;
    // regra de negócio: level up a cada 500 XP
    const novoNivel = Math.floor(usuario.xp / 500) + 1;
    const levelUp = novoNivel > usuario.nivel;
    usuario.nivel = novoNivel;

    // "salvar no banco" inline
    const idx = db.usuarios.findIndex(u => u.id === usuario.id);
    db.usuarios[idx] = usuario;

    // resposta
    res.json({ usuario, levelUp, mensagem: levelUp ? 'Parabéns! Level up!' : 'XP adicionado' });
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

app.listen(3000);
