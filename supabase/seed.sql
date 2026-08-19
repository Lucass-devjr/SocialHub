-- SocialHub: Seed Data for Demo

-- Demo users
INSERT INTO users (id, email, username, full_name, bio, avatar_url, website, github) VALUES
  ('00000000-0000-0000-0000-000000000001', 'ana@demo.com', 'ana_dev', 'Ana Silva', 'Full-stack developer apaixonada por React e Node.js', NULL, 'https://anasilva.dev', 'anasilva'),
  ('00000000-0000-0000-0000-000000000002', 'carlos@demo.com', 'carlos_code', 'Carlos Santos', 'Backend engineer. Go, Rust e distributed systems', NULL, NULL, 'carlossantos'),
  ('00000000-0000-0000-0000-000000000003', 'julia@demo.com', 'juliajs', 'Julia Oliveira', 'Frontend developer. Vue.js e design systems', NULL, 'https://juliaoliveira.com', 'juliaoliveira')
ON CONFLICT (id) DO NOTHING;

-- Demo posts
INSERT INTO posts (id, content, author_id) VALUES
  ('10000000-0000-0000-0000-000000000001', 'Acabei de lançar meu novo projeto open source! Um framework de testes para React Server Components. Link no perfil!', '00000000-0000-0000-0000-000000000001'),
  ('10000000-0000-0000-0000-000000000002', 'Alguém mais está empolgado com as novas features do Go 1.22? Os range-over-func são incríveis para iteradores.', '00000000-0000-0000-0000-000000000002'),
  ('10000000-0000-0000-0000-000000000003', 'Design tip: consistência > criatividade. Um design system bom é invisível para o usuário.', '00000000-0000-0000-0000-000000000003'),
  ('10000000-0000-0000-0000-000000000004', 'TIL: Prisma tem suporte nativo a full-text search no PostgreSQL. Perfeito para features de busca.', '00000000-0000-0000-0000-000000000001'),
  ('10000000-0000-0000-0000-000000000005', 'Refatorei um servico de 2000 linhas em 15 arquivos menores. Testes passaram de 3min para 30s. Small files win!', '00000000-0000-0000-0000-000000000002')
ON CONFLICT (id) DO NOTHING;

-- Demo follows
INSERT INTO follows (follower_id, following_id) VALUES
  ('00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000002'),
  ('00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000003'),
  ('00000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000001'),
  ('00000000-0000-0000-0000-000000000003', '00000000-0000-0000-0000-000000000001')
ON CONFLICT DO NOTHING;

-- Demo likes
INSERT INTO likes (post_id, user_id) VALUES
  ('10000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000002'),
  ('10000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000003'),
  ('10000000-0000-0000-0000-000000000003', '00000000-0000-0000-0000-000000000001'),
  ('10000000-0000-0000-0000-000000000005', '00000000-0000-0000-0000-000000000001')
ON CONFLICT DO NOTHING;

-- Demo comments
INSERT INTO comments (content, post_id, author_id) VALUES
  ('Incrível! Vou testar no meu projeto.', '10000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000002'),
  ('Parabéns pelo lançamento!', '10000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000003'),
  ('100% de acordo. Consistência é tudo.', '10000000-0000-0000-0000-000000000003', '00000000-0000-0000-0000-000000000001')
ON CONFLICT DO NOTHING;

-- Demo notifications
INSERT INTO notifications (type, user_id, actor_id, post_id) VALUES
  ('FOLLOW', '00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000002', NULL),
  ('LIKE', '00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000002', '10000000-0000-0000-0000-000000000001'),
  ('COMMENT', '00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000003', '10000000-0000-0000-0000-000000000001')
ON CONFLICT DO NOTHING;
