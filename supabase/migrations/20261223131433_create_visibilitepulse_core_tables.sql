-- Recovered verbatim from Supabase migration history.
-- Original version: 20261223131433
-- Original name: create_visibilitepulse_core_tables

-- VisibilitePulse initial data model. RLS enabled; policies are added after access review.
create table if not exists public."activity_log" (
  "id" uuid primary key default gen_random_uuid(),
  "created_by_id" uuid references auth.users(id) on delete set null,
  "created_date" timestamptz not null default now(),
  "updated_date" timestamptz not null default now(),
  "actor_name" text,
  "action" text not null,
  "target_type" text,
  "target_label" text,
  "details" text
);
alter table public."activity_log" enable row level security;

create table if not exists public."announcement" (
  "id" uuid primary key default gen_random_uuid(),
  "created_by_id" uuid references auth.users(id) on delete set null,
  "created_date" timestamptz not null default now(),
  "updated_date" timestamptz not null default now(),
  "title" text not null,
  "body" text not null,
  "image_url" text,
  "link_url" text,
  "category" text check ("category" in ('nouveaute','information','partenariat','campagne','conseil','evenement')),
  "published" boolean default true
);
alter table public."announcement" enable row level security;

create table if not exists public."contact_message" (
  "id" uuid primary key default gen_random_uuid(),
  "created_by_id" uuid references auth.users(id) on delete set null,
  "created_date" timestamptz not null default now(),
  "updated_date" timestamptz not null default now(),
  "name" text not null,
  "email" text not null,
  "subject" text,
  "message" text not null,
  "status" text default 'nouveau' check ("status" in ('nouveau','traite')),
  "admin_note" text
);
alter table public."contact_message" enable row level security;

create table if not exists public."conversation" (
  "id" uuid primary key default gen_random_uuid(),
  "created_by_id" uuid references auth.users(id) on delete set null,
  "created_date" timestamptz not null default now(),
  "updated_date" timestamptz not null default now(),
  "user_a_id" text not null,
  "user_b_id" text not null,
  "user_a_name" text,
  "user_b_name" text,
  "subject" text,
  "last_message" text,
  "last_message_at" text
);
alter table public."conversation" enable row level security;

create table if not exists public."faq_item" (
  "id" uuid primary key default gen_random_uuid(),
  "created_by_id" uuid references auth.users(id) on delete set null,
  "created_date" timestamptz not null default now(),
  "updated_date" timestamptz not null default now(),
  "question" text not null,
  "answer" text not null,
  "category" text check ("category" in ('fonctionnement','inscription','demandes','missions','offres','securite','profil')),
  "order" numeric default 0,
  "published" boolean default true
);
alter table public."faq_item" enable row level security;

create table if not exists public."idea" (
  "id" uuid primary key default gen_random_uuid(),
  "created_by_id" uuid references auth.users(id) on delete set null,
  "created_date" timestamptz not null default now(),
  "updated_date" timestamptz not null default now(),
  "title" text not null,
  "description" text not null,
  "author_name" text,
  "author_slug" text,
  "votes" jsonb,
  "status" text default 'nouvelle' check ("status" in ('nouvelle','etudiee','acceptee','refusee')),
  "admin_note" text
);
alter table public."idea" enable row level security;

create table if not exists public."message" (
  "id" uuid primary key default gen_random_uuid(),
  "created_by_id" uuid references auth.users(id) on delete set null,
  "created_date" timestamptz not null default now(),
  "updated_date" timestamptz not null default now(),
  "conversation_id" text not null,
  "user_a_id" text,
  "user_b_id" text,
  "sender_id" text,
  "sender_name" text,
  "body" text not null,
  "read_by_recipient" boolean default false
);
alter table public."message" enable row level security;

create table if not exists public."mission" (
  "id" uuid primary key default gen_random_uuid(),
  "created_by_id" uuid references auth.users(id) on delete set null,
  "created_date" timestamptz not null default now(),
  "updated_date" timestamptz not null default now(),
  "title" text not null,
  "description" text not null,
  "category" text not null check ("category" in ('reseaux_sociaux','applications','sites','autres')),
  "platform" text,
  "conditions" text,
  "is_paid" boolean default false,
  "budget_note" text,
  "participants_wanted" numeric default 1,
  "participants_count" numeric default 0,
  "status" text default 'ouverte' check ("status" in ('ouverte','en_cours','terminee','fermee')),
  "validation_mode" text default 'manuelle' check ("validation_mode" in ('automatique','manuelle')),
  "proof_required" boolean default true,
  "deadline" text,
  "author_name" text,
  "author_slug" text,
  "author_avatar" text,
  "request_id" text
);
alter table public."mission" enable row level security;

create table if not exists public."mission_assignment" (
  "id" uuid primary key default gen_random_uuid(),
  "created_by_id" uuid references auth.users(id) on delete set null,
  "created_date" timestamptz not null default now(),
  "updated_date" timestamptz not null default now(),
  "mission_id" text not null,
  "mission_title" text,
  "mission_owner_id" text,
  "user_name" text,
  "user_slug" text,
  "user_avatar" text,
  "status" text default 'acceptee' check ("status" in ('acceptee','soumise','validee','refusee')),
  "proof_text" text,
  "proof_url" text,
  "admin_note" text,
  "submitted_at" text
);
alter table public."mission_assignment" enable row level security;

create table if not exists public."notification" (
  "id" uuid primary key default gen_random_uuid(),
  "created_by_id" uuid references auth.users(id) on delete set null,
  "created_date" timestamptz not null default now(),
  "updated_date" timestamptz not null default now(),
  "user_id" text not null,
  "type" text check ("type" in ('soutien','mission','message','moderation','annonce','systeme')),
  "title" text not null,
  "body" text,
  "link" text,
  "read" boolean default false
);
alter table public."notification" enable row level security;

create table if not exists public."page_view" (
  "id" uuid primary key default gen_random_uuid(),
  "created_by_id" uuid references auth.users(id) on delete set null,
  "created_date" timestamptz not null default now(),
  "updated_date" timestamptz not null default now(),
  "path" text not null,
  "day" text not null,
  "count" numeric default 0
);
alter table public."page_view" enable row level security;

create table if not exists public."professional_offer" (
  "id" uuid primary key default gen_random_uuid(),
  "created_by_id" uuid references auth.users(id) on delete set null,
  "created_date" timestamptz not null default now(),
  "updated_date" timestamptz not null default now(),
  "title" text not null,
  "platform" text,
  "description" text not null,
  "offer_type" text default 'personnalise' check ("offer_type" in ('gratuit','payant','personnalise')),
  "price_label" text,
  "duration" text,
  "participants" text,
  "features" jsonb,
  "status" text default 'publiee' check ("status" in ('publiee','brouillon')),
  "order" numeric default 0
);
alter table public."professional_offer" enable row level security;

create table if not exists public."profile" (
  "id" uuid primary key default gen_random_uuid(),
  "created_by_id" uuid references auth.users(id) on delete set null,
  "created_date" timestamptz not null default now(),
  "updated_date" timestamptz not null default now(),
  "slug" text,
  "display_name" text not null,
  "profile_type" text default 'individuel' check ("profile_type" in ('individuel','professionnel')),
  "company_name" text,
  "contact_email" text,
  "headline" text,
  "bio" text,
  "about" text,
  "avatar_url" text,
  "cover_url" text,
  "country" text,
  "city" text,
  "activity_type" text check ("activity_type" in ('createur','entreprise','association','developpeur','particulier','autre')),
  "links" jsonb,
  "show_location" boolean default true,
  "show_email" boolean default false,
  "accept_messages" boolean default true,
  "status" text default 'actif' check ("status" in ('actif','suspendu','suppression_demandee')),
  "verified" boolean default false,
  "trust_points" numeric default 0,
  "completed_missions" numeric default 0,
  "given_supports" numeric default 0
);
alter table public."profile" enable row level security;

create table if not exists public."quote_request" (
  "id" uuid primary key default gen_random_uuid(),
  "created_by_id" uuid references auth.users(id) on delete set null,
  "created_date" timestamptz not null default now(),
  "updated_date" timestamptz not null default now(),
  "name" text not null,
  "email" text not null,
  "company" text,
  "platform" text,
  "objective" text,
  "budget" text,
  "details" text not null,
  "status" text default 'nouveau' check ("status" in ('nouveau','en_cours','traite')),
  "admin_note" text
);
alter table public."quote_request" enable row level security;

create table if not exists public."report" (
  "id" uuid primary key default gen_random_uuid(),
  "created_by_id" uuid references auth.users(id) on delete set null,
  "created_date" timestamptz not null default now(),
  "updated_date" timestamptz not null default now(),
  "target_type" text not null check ("target_type" in ('demande','profil','mission','message','idee')),
  "target_id" text,
  "target_label" text,
  "reason" text not null check ("reason" in ('spam','contenu_inapproprie','faux_compte','lien_suspect','harcelement','autre')),
  "details" text,
  "reporter_name" text,
  "status" text default 'nouveau' check ("status" in ('nouveau','traite','rejete')),
  "admin_note" text
);
alter table public."report" enable row level security;

create table if not exists public."support_action" (
  "id" uuid primary key default gen_random_uuid(),
  "created_by_id" uuid references auth.users(id) on delete set null,
  "created_date" timestamptz not null default now(),
  "updated_date" timestamptz not null default now(),
  "request_id" text not null,
  "request_title" text,
  "owner_id" text,
  "helper_name" text,
  "helper_slug" text,
  "helper_avatar" text,
  "message" text,
  "mode" text
);
alter table public."support_action" enable row level security;

create table if not exists public."support_request" (
  "id" uuid primary key default gen_random_uuid(),
  "created_by_id" uuid references auth.users(id) on delete set null,
  "created_date" timestamptz not null default now(),
  "updated_date" timestamptz not null default now(),
  "title" text not null,
  "description" text not null,
  "category" text not null check ("category" in ('reseaux_sociaux','applications','sites','autres')),
  "platform" text,
  "support_type" text,
  "link" text,
  "image_url" text,
  "participation_mode" text check ("participation_mode" in ('gratuit','reciproque','contrepartie')),
  "reciprocity_note" text,
  "participants_wanted" numeric default 1,
  "participants_count" numeric default 0,
  "valid_until" text,
  "status" text default 'active' check ("status" in ('active','cloturee','masquee')),
  "author_name" text,
  "author_slug" text,
  "author_avatar" text
);
alter table public."support_request" enable row level security;

create table if not exists public."site_setting" (
  "id" uuid primary key default gen_random_uuid(),
  "created_by_id" uuid references auth.users(id) on delete set null,
  "created_date" timestamptz not null default now(),
  "updated_date" timestamptz not null default now(),
  "setting_key" text not null,
  "whatsapp_number" text,
  "contact_email" text,
  "public_note" text
);
alter table public."site_setting" enable row level security;

create table if not exists public.user_roles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'member' check (role in ('member','admin')),
  staff_role text check (staff_role in ('principal','moderateur','missions','campagnes')),
  created_at timestamptz not null default now()
);
alter table public.user_roles enable row level security;
