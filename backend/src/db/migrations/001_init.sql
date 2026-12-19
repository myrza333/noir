-- Услуги барбершопа. deleted_at — «мягкое» удаление: старые заявки сохраняют название услуги.
create table services (
  id           serial primary key,
  title        text not null,
  price        integer not null check (price >= 0),
  duration_min integer not null check (duration_min > 0),
  image        text not null,
  is_visible   boolean not null default true,
  sort_order   integer not null default 0,
  deleted_at   timestamptz,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

-- Заявки клиентов.
create table requests (
  id                  serial primary key,
  service_id          integer not null references services(id),
  name                text not null,
  phone               text not null,
  phone_digits        text not null,          -- только цифры, для поиска и проверки дублей
  status              text not null default 'pending'
                      check (status in ('pending', 'booked', 'cancelled')),
  note                text not null default '',
  cancelled_by_client boolean not null default false,
  cancel_token_hash   text not null unique,   -- храним хеш ключа отмены, не сам ключ
  seen_at             timestamptz,            -- null = барбер ещё не видел («новая»)
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now()
);

-- С одного номера может быть только одна активная заявка — это гарантирует сама база.
create unique index requests_one_active_per_phone
  on requests (phone_digits)
  where status in ('pending', 'booked');

create index requests_created_at_idx on requests (created_at desc);

-- Администратор (барбер). Пароль — только bcrypt-хеш.
create table admins (
  id            serial primary key,
  email         text not null unique,
  password_hash text not null,
  created_at    timestamptz not null default now()
);

-- Сессии входа. В cookie лежит токен, в базе — его хеш.
create table sessions (
  id         serial primary key,
  token_hash text not null unique,
  admin_id   integer not null references admins(id) on delete cascade,
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);
