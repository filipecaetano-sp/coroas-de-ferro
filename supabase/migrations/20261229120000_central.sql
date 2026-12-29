-- Coroas de Ferro: central administrativa, relatos dos jogadores, avisos, ajustes remotos e diagnóstico.
--
-- Só acrescenta: não toca em nenhuma tabela, linha ou função da migração anterior. Pode ser rodada de novo sem efeito.
-- O servidor funciona sem ela; quando ela chega, ele percebe em até um minuto, sem precisar ser religado.
-- Mesmas regras de sempre: só o servidor do jogo alcança o esquema `jogo`, com RLS em todas as tabelas.

-- ---------- presença e versão do aplicativo ----------
create table if not exists jogo.atividade (
  reino text not null references jogo.reinos (id) on delete cascade,
  conta uuid not null references jogo.contas (id) on delete cascade,
  ultima timestamptz not null default now(),
  versao integer check (versao between 0 and 1000000),
  sistema text check (char_length(sistema) <= 20),
  convite_em timestamptz,
  primary key (reino, conta)
);
create index if not exists atividade_ultima on jogo.atividade (reino, ultima desc);
comment on table jogo.atividade is 'Uma linha por conta: última atividade e versão do aplicativo. Sem endereço de rede, aparelho ou lugar.';

-- ---------- relatos ----------
create table if not exists jogo.feedbacks (
  id bigint generated always as identity primary key,
  reino text not null references jogo.reinos (id) on delete cascade,
  conta uuid not null references jogo.contas (id) on delete cascade,
  vaga integer not null,
  cid text not null check (char_length(cid) between 8 and 60),
  protocolo text not null check (protocolo ~ '^CF-[0-9A-Z]{8}$'),
  categoria text not null check (categoria in ('bug', 'conexao', 'desempenho', 'visual', 'tutorial', 'economia', 'sugestao', 'outro')),
  texto text not null check (char_length(texto) between 5 and 2000),
  estrelas smallint check (estrelas between 1 and 5),
  versao integer,
  castelo smallint,
  tela text check (char_length(tela) <= 40),
  sistema text check (char_length(sistema) <= 20),
  conexao text check (char_length(conexao) <= 20),
  em timestamptz not null default now(),
  estado text not null default 'novo' check (estado in ('novo', 'analise', 'confirmado', 'corrigido', 'duplicado', 'arquivado')),
  prioridade smallint not null default 0 check (prioridade between 0 and 3),
  principal bigint references jogo.feedbacks (id) on delete set null deferrable,
  resposta text check (char_length(resposta) <= 1000),
  respondido_em timestamptz,
  resposta_lida boolean not null default false,
  nota text check (char_length(nota) <= 2000),
  atualizado_em timestamptz not null default now(),
  unique (reino, conta, cid),
  unique (reino, protocolo),
  check (principal is distinct from id)
);
create index if not exists feedbacks_lista on jogo.feedbacks (reino, id desc);
create index if not exists feedbacks_conta on jogo.feedbacks (conta, id desc);
create index if not exists feedbacks_principal on jogo.feedbacks (principal) where principal is not null;

create table if not exists jogo.feedback_imagens (
  feedback bigint primary key references jogo.feedbacks (id) on delete cascade,
  tipo text not null check (tipo = 'image/jpeg'),
  bytes bytea not null check (octet_length(bytes) <= 122880),
  em timestamptz not null default now()
);

create table if not exists jogo.pesquisas (
  reino text not null references jogo.reinos (id) on delete cascade,
  conta uuid not null references jogo.contas (id) on delete cascade,
  versao integer not null,
  nota smallint not null check (nota between 1 and 5),
  em timestamptz not null default now(),
  primary key (reino, conta, versao)
);

-- ---------- moderação ----------
create table if not exists jogo.advertencias (
  id bigint generated always as identity primary key,
  reino text not null references jogo.reinos (id) on delete cascade,
  conta uuid not null references jogo.contas (id) on delete cascade,
  motivo text not null check (char_length(motivo) between 3 and 300),
  por uuid,
  em timestamptz not null default now(),
  lida_em timestamptz,
  revogada_em timestamptz
);
create index if not exists advertencias_conta on jogo.advertencias (conta, id desc);

-- ---------- comunicação e ajustes ----------
create table if not exists jogo.avisos (
  id bigint generated always as identity primary key,
  reino text not null references jogo.reinos (id) on delete cascade,
  tipo text not null check (tipo in ('manutencao', 'problema', 'correcao', 'novidade', 'evento', 'atualizacao')),
  titulo text not null check (char_length(titulo) between 3 and 80),
  texto text not null check (char_length(texto) between 3 and 800),
  inicio timestamptz not null default now(),
  fim timestamptz not null,
  versao integer check (versao between 1 and 1000000),
  por uuid,
  em timestamptz not null default now(),
  cancelado_em timestamptz,
  check (fim > inicio)
);
create index if not exists avisos_lista on jogo.avisos (reino, id desc);

create table if not exists jogo.ajustes (
  reino text not null references jogo.reinos (id) on delete cascade,
  chave text not null check (chave in ('feedback', 'convite', 'pesquisa', 'presenca', 'avisos')),
  ligado boolean not null,
  por uuid,
  em timestamptz not null default now(),
  primary key (reino, chave)
);

-- ---------- diagnóstico ----------
-- Uma linha por tipo de falha e versão, com contadores. Sem conta, sem cidade e sem texto de jogador.
create table if not exists jogo.falhas (
  reino text not null references jogo.reinos (id) on delete cascade,
  assinatura text not null check (char_length(assinatura) <= 32),
  versao integer not null default 0,
  tipo text not null check (tipo in ('tela', 'sincronia', 'comando', 'conexao', 'travamento', 'lentidao', 'servidor')),
  resumo text not null check (char_length(resumo) <= 240),
  sistema text check (char_length(sistema) <= 20),
  tela text check (char_length(tela) <= 40),
  vezes bigint not null default 0,
  relatos bigint not null default 0,
  primeira timestamptz not null default now(),
  ultima timestamptz not null default now(),
  primary key (reino, assinatura, versao)
);
create index if not exists falhas_ultima on jogo.falhas (reino, ultima desc);

-- Limpeza periódica desta parte. Relato aberto nunca sai por idade.
create or replace function jogo.podar_central(p_reino text) returns void language plpgsql set search_path = '' as $$
begin
  delete from jogo.falhas where reino = p_reino and ultima < now() - interval '30 days';
  delete from jogo.falhas f using (select assinatura, versao, row_number() over (order by ultima desc) n from jogo.falhas where reino = p_reino) v
    where f.reino = p_reino and f.assinatura = v.assinatura and f.versao = v.versao and v.n > 400;
  -- Imagem: 60 dias, 14 depois de o relato ser encerrado, e no máximo 300 por reino (cerca de 35 MB).
  delete from jogo.feedback_imagens i using jogo.feedbacks f where i.feedback = f.id and f.reino = p_reino
    and (i.em < now() - interval '60 days' or f.estado in ('corrigido', 'duplicado', 'arquivado') and f.atualizado_em < now() - interval '14 days');
  delete from jogo.feedback_imagens i using (select x.feedback, row_number() over (order by x.feedback desc) n from jogo.feedback_imagens x join jogo.feedbacks f on f.id = x.feedback where f.reino = p_reino) v
    where i.feedback = v.feedback and v.n > 300;
  delete from jogo.feedbacks where reino = p_reino and estado in ('corrigido', 'duplicado', 'arquivado') and atualizado_em < now() - interval '365 days';
  delete from jogo.avisos where reino = p_reino and coalesce(cancelado_em, fim) < now() - interval '365 days';
end $$;

-- ---------- permissões ----------
do $$ declare t text; begin
  foreach t in array array['atividade', 'feedbacks', 'feedback_imagens', 'pesquisas', 'advertencias', 'avisos', 'ajustes', 'falhas'] loop
    execute format('revoke all on jogo.%I from public, anon, authenticated', t);
    execute format('alter table jogo.%I enable row level security', t);
    execute format('drop policy if exists servidor on jogo.%I', t);
    execute format('create policy servidor on jogo.%I for all to coroas_servidor using (true) with check (true)', t);
    execute format('grant select, insert, update, delete on jogo.%I to coroas_servidor', t);
  end loop;
end $$;
-- Advertência é registro: o servidor a cria e a revoga, mas não a apaga.
revoke delete on jogo.advertencias from coroas_servidor;
revoke all on function jogo.podar_central(text) from public, anon, authenticated;
grant execute on function jogo.podar_central(text) to coroas_servidor;
