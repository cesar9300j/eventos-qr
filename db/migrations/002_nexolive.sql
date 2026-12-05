-- Migración 002 · Tablas de NexoLIVE (Eventos QR)
-- Modelo entidad-relación de 6 tablas con relación muchos-a-muchos.

CREATE TABLE events (
  id          integer     GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  title       varchar(120) NOT NULL CHECK (char_length(title) > 0),
  description text,
  event_date  timestamptz NOT NULL,
  location    varchar(255) NOT NULL,
  capacity    integer     NOT NULL CHECK (capacity > 0),
  status      varchar(50) NOT NULL
);

CREATE TABLE attendees (
  id        integer     GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  full_name varchar(120) NOT NULL,
  email     varchar(255) NOT NULL UNIQUE
);

CREATE TABLE categories (
  id   integer     GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name varchar(100) NOT NULL UNIQUE
);

CREATE TABLE event_categories (
  event_id    integer NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  category_id integer NOT NULL REFERENCES categories(id) ON DELETE CASCADE,
  PRIMARY KEY (event_id, category_id)
);

CREATE TABLE tickets (
  id          integer     GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  event_id    integer     NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  attendee_id integer     NOT NULL REFERENCES attendees(id) ON DELETE CASCADE,
  qr_code     varchar(255) NOT NULL UNIQUE,
  status      varchar(50) NOT NULL,
  issued_at   timestamptz NOT NULL DEFAULT now(),
  UNIQUE(event_id, attendee_id)
);

CREATE TABLE validations (
  id           integer     GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  ticket_id    integer     NOT NULL REFERENCES tickets(id) ON DELETE CASCADE,
  validated_at timestamptz NOT NULL DEFAULT now(),
  result       varchar(50) NOT NULL
);
