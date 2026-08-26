# DER — Almoxarifado Escolar

## 1. Entidades

### Alunos
- id: identificador único do aluno
- nome: nome completo do aluno
- matricula: matrícula escolar, única e obrigatória
- data_criacao: data de cadastro

### Equipamentos
- id: identificador único do equipamento
- nome: nome do equipamento
- numero_patrimonio: número de patrimônio único
- status: DISPONIVEL, EMPRESTADO ou MANUTENCAO
- data_criacao: data do cadastro

### Emprestimos
- id: identificador único do empréstimo
- aluno_id: referência ao aluno
- equipamento_id: referência ao equipamento
- data_retirada: data/hora da retirada
- data_limite_devolucao: prazo máximo da devolução
- data_devolucao: data/hora da devolução, quando existir
- status: ATIVO ou DEVOLVIDO
- observacoes: comentários adicionais
- data_criacao: data do registro

## 2. Relacionamentos

- Alunos 1:N com Empréstimos
- Equipamentos 1:N com Empréstimos

Um aluno pode ter vários empréstimos ao longo do tempo, e um equipamento pode aparecer em vários empréstimos ao longo do tempo.

## 3. Cardinalidades

- Um aluno pode ter zero ou muitos empréstimos.
- Um empréstimo pertence a um único aluno.
- Um equipamento pode ter zero ou muitos empréstimos.
- Um empréstimo pertence a um único equipamento.

## 4. Chaves e constraints

- PK em todas as tabelas
- FK em emprestimos.aluno_id referenciando alunos.id
- FK em emprestimos.equipamento_id referenciando equipamentos.id
- UNIQUE em alunos.matricula e equipamentos.numero_patrimonio
- NOT NULL nos campos obrigatórios
- CHECK/ENUM para status do equipamento e do empréstimo
- Índices em status, matrícula, patrimônio e datas de devolução

## 5. Regras de integridade

- Não é permitido duplicar matrícula
- Não é permitido duplicar patrimônio
- Empréstimo não pode existir sem aluno
- Empréstimo não pode existir sem equipamento
- O histórico de empréstimos nunca é apagado
- O delete em empréstimos não deve ser em cascata
