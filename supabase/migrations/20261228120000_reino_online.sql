-- Coroas de Ferro: persistência do reino online.
--
-- Princípios
--   1. Só o servidor do jogo escreve. O aplicativo fala com o Supabase apenas para se autenticar; o resto passa pelo servidor.
--   2. O esquema `jogo` não é exposto pela Data API, não concede nada a anon/authenticated e tem RLS em todas as tabelas.
--   3. O estado do mundo segue a divisão em entidades do motor (entities.ts). `corpo` é json, e não jsonb, para preservar a ordem
--      das chaves: o motor é determinístico e a ordem faz parte do estado.
--   4. Toda gravação passa por jogo.gravar(): uma transação, conferida contra a revisão e contra o escritor atual do reino.
--
-- Nenhuma senha aqui: depois de aplicar, definir a do papel do servidor no editor SQL (docs/SERVIDOR_ONLINE.md).

do $$ begin
  if not exists (select 1 from pg_roles where rolname = 'coroas_servidor') then
    create role coroas_servidor nologin noinherit nosuperuser nocreatedb nocreaterole;
  end if;
end $$;

create schema if not exists jogo;
revoke all on schema jogo from public;
grant usage on schema jogo to coroas_servidor;

-- ---------- contas ----------
create table jogo.contas (
  id uuid primary key references auth.users (id) on delete cascade,
  criada_em timestamptz not null default now(),
  ultimo_acesso timestamptz not null default now(),
  exclusao_pedida_em timestamptz
);
create index contas_exclusao on jogo.contas (exclusao_pedida_em) where exclusao_pedida_em is not null;
comment on table jogo.contas is 'Conta do jogo. A identidade é a do Supabase Auth; nome público e aparência ficam na entidade player da cidade.';

create table jogo.papeis (
  conta uuid not null references jogo.contas (id) on delete cascade,
  papel text not null check (papel in ('moderador', 'administrador')),
  concedido_em timestamptz not null default now(),
  primary key (conta, papel)
);
comment on table jogo.papeis is 'Concedido só por SQL, no painel do dono. Nunca por comando do jogo nem por dado do token.';

create table jogo.banimentos (
  id bigint generated always as identity primary key,
  conta uuid not null references jogo.contas (id) on delete cascade,
  motivo text not null check (char_length(motivo) between 3 and 300),
  desde timestamptz not null default now(),
  ate timestamptz,
  por uuid,
  revogado_em timestamptz,
  check (ate is null or ate > desde)
);
create index banimentos_conta on jogo.banimentos (conta) where revogado_em is null;

create table jogo.sessoes_encerradas (
  sessao uuid primary key,
  ate timestamptz not null
);
comment on table jogo.sessoes_encerradas is 'Sessões que saíram antes de o token vencer. Some sozinho em jogo.podar().';

-- ---------- reino ----------
create table jogo.reinos (
  id text primary key check (id ~ '^[a-z0-9-]{3,40}$'),
  nome text not null check (char_length(nome) between 3 and 40),
  ambiente text not null check (ambiente in ('teste', 'oficial')),
  estado text not null default 'aberto' check (estado in ('aberto', 'fechado', 'encerrado')),
  rev bigint not null default 0 check (rev >= 0),
  escritor uuid,
  lote uuid,
  regras text not null default '',
  criado_em timestamptz not null default now(),
  gravado_em timestamptz not null default now()
);
comment on column jogo.reinos.escritor is 'Processo que tem o direito de gravar. Um servidor novo toma o lugar; o antigo perde a próxima gravação e encerra.';

create table jogo.vagas (
  reino text not null references jogo.reinos (id) on delete cascade,
  vaga integer not null check (vaga >= 13),
  conta uuid references jogo.contas (id) on delete set null,
  criada_em timestamptz not null default now(),
  encerrada_em timestamptz,
  primary key (reino, vaga),
  unique (reino, conta)
);
create index vagas_conta on jogo.vagas (conta);

create table jogo.entidades (
  reino text not null references jogo.reinos (id) on delete cascade,
  id text not null,
  tipo text not null,
  dono integer not null check (dono >= -1),
  rev bigint not null,
  esquema smallint not null default 1,
  corpo json not null,
  primary key (reino, id)
);
create index entidades_dono on jogo.entidades (reino, dono, tipo);
create index entidades_tipo on jogo.entidades (reino, tipo);

-- Projeção para consultas por região e para impedir, no próprio banco, duas cidades na mesma casa.
create table jogo.cidades (
  reino text not null references jogo.reinos (id) on delete cascade,
  vaga integer not null check (vaga >= 0),
  x smallint not null check (x >= 0),
  y smallint not null check (y >= 0),
  castelo smallint not null check (castelo between 1 and 40),
  poder bigint not null check (poder >= 0),
  alianca integer not null default -1,
  humana boolean not null,
  primary key (reino, vaga),
  constraint cidades_casa unique (reino, x, y) deferrable initially deferred
);
create index cidades_poder on jogo.cidades (reino, poder desc);
create index cidades_alianca on jogo.cidades (reino, alianca) where alianca >= 0;

create table jogo.recibos (
  reino text not null references jogo.reinos (id) on delete cascade,
  vaga integer not null,
  comando text not null check (char_length(comando) between 1 and 90),
  resumo text not null,
  resposta json not null,
  em timestamptz not null default now(),
  primary key (reino, vaga, comando)
);
create index recibos_poda on jogo.recibos (reino, vaga, em desc);

create table jogo.operacoes (
  n bigint generated always as identity primary key,
  reino text not null references jogo.reinos (id) on delete cascade,
  t bigint not null,
  vaga integer not null,
  comando text not null,
  tipo text not null,
  resultado text not null
);
create index operacoes_vaga on jogo.operacoes (reino, vaga, n desc);

create table jogo.fluxos (
  reino text not null references jogo.reinos (id) on delete cascade,
  dia integer not null,
  causa text not null,
  madeira bigint not null default 0,
  comida bigint not null default 0,
  pedra bigint not null default 0,
  ferro bigint not null default 0,
  primary key (reino, dia, causa)
);

-- ---------- convívio ----------
create table jogo.mensagens (
  reino text not null references jogo.reinos (id) on delete cascade,
  canal text not null,
  id bigint not null check (id > 0),
  autor integer not null,
  t bigint not null,
  cid text not null,
  pedido text not null,
  texto text not null check (char_length(texto) <= 1000),
  resposta bigint,
  cartao text,
  apagada smallint not null default 0,
  primary key (reino, canal, id)
);
create index mensagens_autor on jogo.mensagens (reino, autor, t);

create table jogo.envios (
  reino text not null references jogo.reinos (id) on delete cascade,
  autor integer not null,
  cid text not null,
  pedido text not null,
  canal text not null,
  id bigint not null,
  primary key (reino, autor, cid)
);

create table jogo.fotos (
  reino text not null references jogo.reinos (id) on delete cascade,
  autor integer not null,
  v integer not null,
  tipo text,
  bytes bytea check (octet_length(bytes) <= 40960),
  primary key (reino, autor)
);

-- Curtidas, amizades, pedidos, bloqueios, silêncios e leituras, por campo e chave (social.ts).
create table jogo.vinculos (
  reino text not null references jogo.reinos (id) on delete cascade,
  campo text not null,
  chave text not null,
  valor json not null,
  primary key (reino, campo, chave)
);

create table jogo.denuncias (
  reino text not null references jogo.reinos (id) on delete cascade,
  id bigint not null,
  de integer not null,
  alvo integer not null,
  t bigint not null,
  resolvida boolean not null default false,
  corpo json not null,
  primary key (reino, id)
);
create index denuncias_abertas on jogo.denuncias (reino, id) where not resolvida;

-- ---------- auditoria ----------
create table jogo.auditoria (
  n bigint generated always as identity primary key,
  em timestamptz not null default now(),
  reino text,
  ator uuid,
  acao text not null check (char_length(acao) <= 60),
  alvo text,
  detalhe json
);
comment on table jogo.auditoria is 'Só acrescenta. Moderação, banimentos, exclusões e troca de escritor.';
create function jogo.auditoria_imutavel() returns trigger language plpgsql set search_path = '' as $$
begin raise exception 'auditoria é somente acréscimo' using errcode = '42501'; end $$;
create trigger auditoria_imutavel before update or delete on jogo.auditoria for each row execute function jogo.auditoria_imutavel();

-- ---------- lista pública de reinos ----------
-- Única tabela que o aplicativo lê direto: diz onde está o servidor. Sem dado de jogador.
create table public.reinos_publicos (
  id text primary key references jogo.reinos (id) on delete cascade,
  nome text not null,
  url text not null check (url ~ '^https://[a-z0-9.-]+(:[0-9]{2,5})?$'),
  estado text not null check (estado in ('aberto', 'fechado', 'encerrado')),
  ambiente text not null check (ambiente in ('teste', 'oficial')),
  versao_minima integer not null default 0,
  atualizado_em timestamptz not null default now()
);

-- ---------- gravação ----------
-- p_carga: {rev, entidades, removidas, cidades, recibos, operacoes, fluxos, vagas, encerradas, linhas:{tabela:{grava,apaga}}, sessoes, auditoria}
-- Devolve true quando gravou e false quando este mesmo lote já estava gravado (resposta perdida e pedido repetido).
create function jogo.gravar(p_reino text, p_escritor uuid, p_de bigint, p_lote uuid, p_carga json) returns boolean
language plpgsql set search_path = '' as $$
declare v_para bigint := (p_carga ->> 'rev')::bigint;
begin
  if v_para < p_de then raise exception 'REVISAO' using errcode = 'CF002'; end if;
  update jogo.reinos set rev = v_para, lote = p_lote, gravado_em = now()
   where id = p_reino and escritor = p_escritor and rev = p_de and lote is distinct from p_lote;
  if not found then
    if exists (select 1 from jogo.reinos where id = p_reino and escritor = p_escritor and rev = v_para and lote = p_lote) then return false; end if;
    raise exception 'ESCRITOR' using errcode = 'CF001';
  end if;

  delete from jogo.entidades e using json_array_elements_text(coalesce(p_carga -> 'removidas', '[]')) r where e.reino = p_reino and e.id = r.value;
  insert into jogo.entidades (reino, id, tipo, dono, rev, esquema, corpo)
    select p_reino, x ->> 'id', x ->> 'tipo', (x ->> 'dono')::int, v_para, 1, x -> 'corpo' from json_array_elements(coalesce(p_carga -> 'entidades', '[]')) x
    on conflict (reino, id) do update set tipo = excluded.tipo, dono = excluded.dono, rev = excluded.rev, corpo = excluded.corpo;

  insert into jogo.cidades (reino, vaga, x, y, castelo, poder, alianca, humana)
    select p_reino, c.vaga, c.x, c.y, c.castelo, c.poder, c.alianca, c.humana
      from json_to_recordset(coalesce(p_carga -> 'cidades', '[]')) c (vaga int, x smallint, y smallint, castelo smallint, poder bigint, alianca int, humana boolean)
    on conflict (reino, vaga) do update set x = excluded.x, y = excluded.y, castelo = excluded.castelo, poder = excluded.poder, alianca = excluded.alianca, humana = excluded.humana;

  -- A conta pode ter sido apagada entre o pedido e a gravação: a cidade fica sem dono e é desocupada na conciliação.
  insert into jogo.vagas (reino, vaga, conta)
    select p_reino, v.vaga, (select c.id from jogo.contas c where c.id = v.conta) from json_to_recordset(coalesce(p_carga -> 'vagas', '[]')) v (vaga int, conta uuid);
  update jogo.vagas v set conta = null, encerrada_em = now()
    from json_array_elements_text(coalesce(p_carga -> 'encerradas', '[]')) e where v.reino = p_reino and v.vaga = e.value::int;

  insert into jogo.recibos (reino, vaga, comando, resumo, resposta)
    select p_reino, (x ->> 'vaga')::int, x ->> 'comando', x ->> 'resumo', x -> 'resposta' from json_array_elements(coalesce(p_carga -> 'recibos', '[]')) x;
  insert into jogo.operacoes (reino, t, vaga, comando, tipo, resultado)
    select p_reino, o.t, o.vaga, o.comando, o.tipo, o.resultado
      from json_to_recordset(coalesce(p_carga -> 'operacoes', '[]')) o (t bigint, vaga int, comando text, tipo text, resultado text);
  insert into jogo.fluxos as f (reino, dia, causa, madeira, comida, pedra, ferro)
    select p_reino, x.dia, x.causa, x.m, x.c, x.p, x.f from json_to_recordset(coalesce(p_carga -> 'fluxos', '[]')) x (dia int, causa text, m bigint, c bigint, p bigint, f bigint)
    on conflict (reino, dia, causa) do update set madeira = f.madeira + excluded.madeira, comida = f.comida + excluded.comida, pedra = f.pedra + excluded.pedra, ferro = f.ferro + excluded.ferro;

  delete from jogo.mensagens m using json_to_recordset(coalesce(p_carga #> '{linhas,mensagens,apaga}', '[]')) a (canal text, id bigint)
    where m.reino = p_reino and m.canal = a.canal and m.id = a.id;
  insert into jogo.mensagens (reino, canal, id, autor, t, cid, pedido, texto, resposta, cartao, apagada)
    select p_reino, m.canal, m.id, m.autor, m.t, m.cid, m.pedido, m.texto, m.resposta, m.cartao, m.apagada
      from json_to_recordset(coalesce(p_carga #> '{linhas,mensagens,grava}', '[]')) m (canal text, id bigint, autor int, t bigint, cid text, pedido text, texto text, resposta bigint, cartao text, apagada smallint)
    on conflict (reino, canal, id) do update set texto = excluded.texto, cartao = excluded.cartao, apagada = excluded.apagada;
  delete from jogo.envios e using json_to_recordset(coalesce(p_carga #> '{linhas,envios,apaga}', '[]')) a (autor int, cid text)
    where e.reino = p_reino and e.autor = a.autor and e.cid = a.cid;
  insert into jogo.envios (reino, autor, cid, pedido, canal, id)
    select p_reino, e.autor, e.cid, e.pedido, e.canal, e.id from json_to_recordset(coalesce(p_carga #> '{linhas,envios,grava}', '[]')) e (autor int, cid text, pedido text, canal text, id bigint)
    on conflict (reino, autor, cid) do nothing;
  delete from jogo.fotos f using json_to_recordset(coalesce(p_carga #> '{linhas,fotos,apaga}', '[]')) a (autor int)
    where f.reino = p_reino and f.autor = a.autor;
  insert into jogo.fotos (reino, autor, v, tipo, bytes)
    select p_reino, f.autor, f.v, f.tipo, decode(f.bytes, 'base64') from json_to_recordset(coalesce(p_carga #> '{linhas,fotos,grava}', '[]')) f (autor int, v int, tipo text, bytes text)
    on conflict (reino, autor) do update set v = excluded.v, tipo = excluded.tipo, bytes = excluded.bytes;
  delete from jogo.vinculos v using json_to_recordset(coalesce(p_carga #> '{linhas,vinculos,apaga}', '[]')) a (campo text, chave text)
    where v.reino = p_reino and v.campo = a.campo and v.chave = a.chave;
  insert into jogo.vinculos (reino, campo, chave, valor)
    select p_reino, x ->> 'campo', x ->> 'chave', x -> 'valor' from json_array_elements(coalesce(p_carga #> '{linhas,vinculos,grava}', '[]')) x
    on conflict (reino, campo, chave) do update set valor = excluded.valor;
  delete from jogo.denuncias d using json_to_recordset(coalesce(p_carga #> '{linhas,denuncias,apaga}', '[]')) a (id bigint)
    where d.reino = p_reino and d.id = a.id;
  insert into jogo.denuncias (reino, id, de, alvo, t, resolvida, corpo)
    select p_reino, (x ->> 'id')::bigint, (x ->> 'de')::int, (x ->> 'alvo')::int, (x ->> 't')::bigint, coalesce((x ->> 'resolvida')::boolean, false), x
      from json_array_elements(coalesce(p_carga #> '{linhas,denuncias,grava}', '[]')) x
    on conflict (reino, id) do update set resolvida = excluded.resolvida, corpo = excluded.corpo;

  insert into jogo.auditoria (reino, ator, acao, alvo, detalhe)
    select p_reino, (x ->> 'ator')::uuid, x ->> 'acao', x ->> 'alvo', x -> 'detalhe' from json_array_elements(coalesce(p_carga -> 'auditoria', '[]')) x;
  return true;
end $$;

-- Toma o direito de escrita e cria o reino na primeira vez. Um reino oficial nunca vira de teste, nem o contrário.
create function jogo.assumir(p_reino text, p_nome text, p_ambiente text, p_escritor uuid, p_regras text) returns bigint
language plpgsql set search_path = '' as $$
declare v jogo.reinos;
begin
  insert into jogo.reinos (id, nome, ambiente, regras) values (p_reino, p_nome, p_ambiente, p_regras) on conflict (id) do nothing;
  select * into v from jogo.reinos where id = p_reino for update;
  if v.ambiente <> p_ambiente then raise exception 'AMBIENTE' using errcode = 'CF003'; end if;
  update jogo.reinos set escritor = p_escritor, regras = p_regras, nome = p_nome where id = p_reino;
  insert into jogo.auditoria (reino, acao, detalhe) values (p_reino, 'escritor', json_build_object('rev', v.rev, 'regras', p_regras));
  return v.rev;
end $$;

-- Limpeza periódica: o plano gratuito tem 500 MB.
create function jogo.podar(p_reino text) returns void language plpgsql set search_path = '' as $$
begin
  delete from jogo.recibos r using (select vaga, comando, row_number() over (partition by vaga order by em desc, comando) n from jogo.recibos where reino = p_reino) v
    where r.reino = p_reino and r.vaga = v.vaga and r.comando = v.comando and v.n > 512;
  delete from jogo.operacoes where reino = p_reino and t < (extract(epoch from now()) * 1000)::bigint - 30 * 86400000::bigint;
  delete from jogo.fluxos where reino = p_reino and dia < (extract(epoch from now()) / 86400)::int - 180;
  delete from jogo.sessoes_encerradas where ate < now();
end $$;

-- Apaga a identidade no Supabase Auth. Executa como dono da função porque o papel do servidor não enxerga o esquema auth.
-- Só aceita conta que pediu a exclusão antes: um erro do servidor não apaga conta alheia.
create function jogo.apagar_identidade(p_conta uuid) returns boolean language plpgsql security definer set search_path = '' as $$
begin
  if not exists (select 1 from jogo.contas where id = p_conta and exclusao_pedida_em is not null) then return false; end if;
  delete from auth.users where id = p_conta;
  return found;
end $$;

-- A conta do jogo só nasce para um usuário que existe no Auth, com e-mail confirmado e não anônimo.
create function jogo.abrir_conta(p_conta uuid) returns boolean language plpgsql security definer set search_path = '' as $$
begin
  if not exists (select 1 from auth.users u where u.id = p_conta and u.email_confirmed_at is not null and u.email is not null and not coalesce(u.is_anonymous, false)) then return false; end if;
  insert into jogo.contas (id) values (p_conta) on conflict (id) do update set ultimo_acesso = now();
  return true;
end $$;

-- ---------- leitura por assunto ----------
create view jogo.v_perfis with (security_invoker = true) as
  select reino, dono as vaga, corpo -> 'perfil' ->> 'nome' as nome, corpo -> 'perfil' as perfil, corpo -> 'vip' as vip, corpo ->> 't' as t from jogo.entidades where tipo = 'player' and dono >= 13;
create view jogo.v_construcoes with (security_invoker = true) as
  select reino, dono as vaga, corpo -> 'levels' as niveis, corpo -> 'layout' as lotes, corpo -> 'agenda' as agenda, corpo -> 'stock' as producao from jogo.entidades where tipo = 'city';
create view jogo.v_pesquisas with (security_invoker = true) as
  select reino, dono as vaga, corpo -> 'tech' as niveis, corpo -> 'tier' as patamares from jogo.entidades where tipo = 'research';
create view jogo.v_recursos with (security_invoker = true) as
  select reino, dono as vaga, (corpo -> 'r' ->> 0)::bigint as madeira, (corpo -> 'r' ->> 1)::bigint as comida, (corpo -> 'r' ->> 2)::bigint as pedra, (corpo -> 'r' ->> 3)::bigint as ferro from jogo.entidades where tipo = 'player';
create view jogo.v_tropas with (security_invoker = true) as
  select reino, dono as vaga, corpo -> 'army' as disponiveis, corpo -> 'hurt' as feridas, corpo -> 'dead' as mortas from jogo.entidades where tipo = 'army';
create view jogo.v_inventarios with (security_invoker = true) as
  select reino, dono as vaga, corpo -> 'inventory' as itens from jogo.entidades where tipo = 'inventory';
create view jogo.v_equipamentos with (security_invoker = true) as
  select reino, dono as vaga, corpo -> 'gear' as pecas from jogo.entidades where tipo = 'equipment';
create view jogo.v_marchas with (security_invoker = true) as
  select reino, dono as vaga, corpo -> 'job' ->> 'kind' as fase, corpo -> 'job' ->> 'action' as acao, corpo -> 'job' -> 'p' as destino, corpo -> 'job' -> 'a' as tropas,
         to_timestamp((corpo -> 'job' ->> 'start')::bigint / 1000.0) as partida, to_timestamp((corpo -> 'job' ->> 'end')::bigint / 1000.0) as chegada from jogo.entidades where tipo = 'march';
create view jogo.v_filas with (security_invoker = true) as
  select reino, dono as vaga, corpo -> 'job' ->> 'kind' as tipo, corpo -> 'job' ->> 'q' as fila, to_timestamp((corpo -> 'job' ->> 'end')::bigint / 1000.0) as termina from jogo.entidades where tipo = 'queue';
create view jogo.v_aliancas with (security_invoker = true) as
  select reino, (corpo ->> 'id')::int as alianca, corpo ->> 'name' as nome, corpo ->> 'tag' as sigla, (corpo ->> 'leader')::int as lider, corpo -> 'officers' as oficiais, corpo -> 'diplomacy' as diplomacia from jogo.entidades where tipo = 'alliance';
create view jogo.v_batalhas with (security_invoker = true) as
  select e.reino, e.dono as vaga, m ->> 'title' as titulo, to_timestamp((m ->> 't')::bigint / 1000.0) as em, m ->> 'action' as acao, m -> 'p' as lugar, m -> 'battle' as resultado
    from jogo.entidades e cross join lateral json_array_elements(e.corpo -> 'mail') m where e.tipo = 'report' and m -> 'battle' is not null;
create view jogo.v_eventos with (security_invoker = true) as
  select reino, corpo -> 'cup' as capital, corpo -> 'court' as corte, corpo -> 'cacadas' -> 'chefes' as chefes from jogo.entidades where tipo = 'kingdom';
create view jogo.v_ranking with (security_invoker = true) as
  select reino, vaga, poder, castelo, alianca, rank() over (partition by reino order by poder desc) as posicao from jogo.cidades;

-- ---------- permissões ----------
do $$ declare t record; begin
  for t in select c.relname, c.relkind from pg_class c join pg_namespace n on n.oid = c.relnamespace where n.nspname = 'jogo' and c.relkind in ('r', 'v') loop
    execute format('revoke all on jogo.%I from public, anon, authenticated', t.relname);
    if t.relkind = 'r' then
      execute format('alter table jogo.%I enable row level security', t.relname);
      execute format('create policy servidor on jogo.%I for all to coroas_servidor using (true) with check (true)', t.relname);
      execute format('grant select, insert, update, delete on jogo.%I to coroas_servidor', t.relname);
    else
      execute format('grant select on jogo.%I to coroas_servidor', t.relname);
    end if;
  end loop;
end $$;
-- O servidor lê papéis, mas não os concede; escreve auditoria, mas não a altera; não apaga conta nem reino direto.
revoke insert, update, delete on jogo.papeis from coroas_servidor;
revoke update, delete on jogo.auditoria from coroas_servidor;
revoke insert, delete on jogo.contas from coroas_servidor;
revoke delete on jogo.reinos from coroas_servidor;

revoke all on all functions in schema jogo from public, anon, authenticated;
grant execute on function jogo.gravar(text, uuid, bigint, uuid, json), jogo.assumir(text, text, text, uuid, text), jogo.podar(text), jogo.apagar_identidade(uuid), jogo.abrir_conta(uuid) to coroas_servidor;

alter table public.reinos_publicos enable row level security;
revoke all on public.reinos_publicos from public, anon, authenticated;
grant select on public.reinos_publicos to anon, authenticated;
grant select, insert, update on public.reinos_publicos to coroas_servidor;
create policy leitura on public.reinos_publicos for select to anon, authenticated using (estado <> 'encerrado');
create policy servidor on public.reinos_publicos for all to coroas_servidor using (true) with check (true);

alter default privileges in schema jogo revoke all on tables from public, anon, authenticated;
alter default privileges in schema jogo revoke all on functions from public, anon, authenticated;
