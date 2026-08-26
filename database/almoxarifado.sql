CREATE DATABASE IF NOT EXISTS almoxarifado_escola;
USE almoxarifado_escola;

CREATE TABLE IF NOT EXISTS alunos (
  id INT PRIMARY KEY AUTO_INCREMENT,
  nome VARCHAR(150) NOT NULL,
  matricula VARCHAR(50) NOT NULL UNIQUE,
  data_criacao TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_alunos_matricula (matricula)
);

CREATE TABLE IF NOT EXISTS equipamentos (
  id INT PRIMARY KEY AUTO_INCREMENT,
  nome VARCHAR(150) NOT NULL,
  numero_patrimonio VARCHAR(80) NOT NULL UNIQUE,
  status ENUM('DISPONIVEL', 'EMPRESTADO', 'MANUTENCAO') NOT NULL DEFAULT 'DISPONIVEL',
  data_criacao TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_equipamentos_status (status),
  INDEX idx_equipamentos_patrimonio (numero_patrimonio)
);

CREATE TABLE IF NOT EXISTS emprestimos (
  id INT PRIMARY KEY AUTO_INCREMENT,
  aluno_id INT NOT NULL,
  equipamento_id INT NOT NULL,
  data_retirada DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  data_limite_devolucao DATETIME NOT NULL,
  data_devolucao DATETIME NULL,
  status ENUM('ATIVO', 'DEVOLVIDO') NOT NULL DEFAULT 'ATIVO',
  observacoes TEXT NULL,
  data_criacao TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_emprestimos_aluno FOREIGN KEY (aluno_id) REFERENCES alunos(id),
  CONSTRAINT fk_emprestimos_equipamento FOREIGN KEY (equipamento_id) REFERENCES equipamentos(id),
  INDEX idx_emprestimos_status (status),
  INDEX idx_emprestimos_aluno (aluno_id),
  INDEX idx_emprestimos_equipamento (equipamento_id),
  INDEX idx_emprestimos_data_limite (data_limite_devolucao)
);

INSERT INTO alunos (nome, matricula) VALUES
('Ana Souza', '202401-001'),
('Bruno Costa', '202401-002'),
('Carla Mendes', '202401-003'),
('Diego Ribeiro', '202401-004');

INSERT INTO equipamentos (nome, numero_patrimonio, status) VALUES
('Notebook Lenovo', 'PAT-1001', 'DISPONIVEL'),
('Multímetro Digital', 'PAT-1002', 'DISPONIVEL'),
('Kit Robótica', 'PAT-1003', 'EMPRESTADO'),
('Projetor Epson', 'PAT-1004', 'MANUTENCAO'),
('Cabo HDMI', 'PAT-1005', 'DISPONIVEL');

INSERT INTO emprestimos (aluno_id, equipamento_id, data_retirada, data_limite_devolucao, data_devolucao, status, observacoes)
VALUES
(1, 3, '2026-08-10 08:00:00', '2026-08-15 18:00:00', NULL, 'ATIVO', 'Uso em laboratório de informática'),
(2, 1, '2026-08-01 09:00:00', '2026-08-05 18:00:00', '2026-08-04 17:30:00', 'DEVOLVIDO', 'Retornou em bom estado'),
(3, 5, '2026-08-02 10:30:00', '2026-08-07 18:00:00', NULL, 'ATIVO', 'Empréstimo para apresentação');

UPDATE equipamentos SET status = 'EMPRESTADO' WHERE id = 3;
UPDATE equipamentos SET status = 'DISPONIVEL' WHERE id = 1;
UPDATE equipamentos SET status = 'DISPONIVEL' WHERE id = 5;

SELECT 'Banco de dados configurado com sucesso.' AS status;
