--
-- PostgreSQL database dump
--

\restrict 88QH15AItEz17CLAnEiiqs9NPxUPjcl2HGarYQ5UYMt5Mcw7h2la5QdxlTgumOA

-- Dumped from database version 18.6
-- Dumped by pg_dump version 18.6

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

ALTER TABLE IF EXISTS ONLY public.reports DROP CONSTRAINT IF EXISTS reports_reporter_id_fkey;
ALTER TABLE IF EXISTS ONLY public.reports DROP CONSTRAINT IF EXISTS reports_reported_user_id_fkey;
ALTER TABLE IF EXISTS ONLY public.reports DROP CONSTRAINT IF EXISTS reports_post_id_fkey;
ALTER TABLE IF EXISTS ONLY public.reports DROP CONSTRAINT IF EXISTS reports_comment_id_fkey;
ALTER TABLE IF EXISTS ONLY public.ratings DROP CONSTRAINT IF EXISTS ratings_user_id_fkey;
ALTER TABLE IF EXISTS ONLY public.ratings DROP CONSTRAINT IF EXISTS ratings_post_id_fkey;
ALTER TABLE IF EXISTS ONLY public.posts DROP CONSTRAINT IF EXISTS posts_user_id_fkey;
ALTER TABLE IF EXISTS ONLY public.post_tags DROP CONSTRAINT IF EXISTS post_tags_tag_id_fkey;
ALTER TABLE IF EXISTS ONLY public.post_tags DROP CONSTRAINT IF EXISTS post_tags_post_id_fkey;
ALTER TABLE IF EXISTS ONLY public.notifications DROP CONSTRAINT IF EXISTS notifications_user_id_fkey;
ALTER TABLE IF EXISTS ONLY public.notifications DROP CONSTRAINT IF EXISTS notifications_actor_id_fkey;
ALTER TABLE IF EXISTS ONLY public.notification_reports DROP CONSTRAINT IF EXISTS notification_reports_report_id_fkey;
ALTER TABLE IF EXISTS ONLY public.notification_reports DROP CONSTRAINT IF EXISTS notification_reports_notification_id_fkey;
ALTER TABLE IF EXISTS ONLY public.notification_ratings DROP CONSTRAINT IF EXISTS notification_ratings_rating_id_fkey;
ALTER TABLE IF EXISTS ONLY public.notification_ratings DROP CONSTRAINT IF EXISTS notification_ratings_notification_id_fkey;
ALTER TABLE IF EXISTS ONLY public.notification_interests DROP CONSTRAINT IF EXISTS notification_interests_notification_id_fkey;
ALTER TABLE IF EXISTS ONLY public.notification_interests DROP CONSTRAINT IF EXISTS notification_interests_interest_id_fkey;
ALTER TABLE IF EXISTS ONLY public.notification_follows DROP CONSTRAINT IF EXISTS notification_follows_notification_id_fkey;
ALTER TABLE IF EXISTS ONLY public.notification_follows DROP CONSTRAINT IF EXISTS notification_follows_follower_id_fkey;
ALTER TABLE IF EXISTS ONLY public.notification_comments DROP CONSTRAINT IF EXISTS notification_comments_notification_id_fkey;
ALTER TABLE IF EXISTS ONLY public.notification_comments DROP CONSTRAINT IF EXISTS notification_comments_comment_id_fkey;
ALTER TABLE IF EXISTS ONLY public.messages DROP CONSTRAINT IF EXISTS messages_sender_id_fkey;
ALTER TABLE IF EXISTS ONLY public.messages DROP CONSTRAINT IF EXISTS messages_interest_id_fkey;
ALTER TABLE IF EXISTS ONLY public.media DROP CONSTRAINT IF EXISTS media_post_id_fkey;
ALTER TABLE IF EXISTS ONLY public.interests DROP CONSTRAINT IF EXISTS interests_user_id_fkey;
ALTER TABLE IF EXISTS ONLY public.interests DROP CONSTRAINT IF EXISTS interests_post_id_fkey;
ALTER TABLE IF EXISTS ONLY public.follows DROP CONSTRAINT IF EXISTS follows_following_id_fkey;
ALTER TABLE IF EXISTS ONLY public.follows DROP CONSTRAINT IF EXISTS follows_follower_id_fkey;
ALTER TABLE IF EXISTS ONLY public.comments DROP CONSTRAINT IF EXISTS comments_user_id_fkey;
ALTER TABLE IF EXISTS ONLY public.comments DROP CONSTRAINT IF EXISTS comments_post_id_fkey;
ALTER TABLE IF EXISTS ONLY public.collections DROP CONSTRAINT IF EXISTS collections_user_id_fkey;
ALTER TABLE IF EXISTS ONLY public.collection_items DROP CONSTRAINT IF EXISTS collection_items_post_id_fkey;
ALTER TABLE IF EXISTS ONLY public.collection_items DROP CONSTRAINT IF EXISTS collection_items_collection_id_fkey;
DROP INDEX IF EXISTS public.ratings_post_id_user_id_idx;
DROP INDEX IF EXISTS public.interests_user_id_post_id_idx;
DROP INDEX IF EXISTS public."IDX_session_expire";
ALTER TABLE IF EXISTS ONLY public.users DROP CONSTRAINT IF EXISTS users_username_key;
ALTER TABLE IF EXISTS ONLY public.users DROP CONSTRAINT IF EXISTS users_pkey;
ALTER TABLE IF EXISTS ONLY public.users DROP CONSTRAINT IF EXISTS users_email_key;
ALTER TABLE IF EXISTS ONLY public.tags DROP CONSTRAINT IF EXISTS tags_pkey;
ALTER TABLE IF EXISTS ONLY public.tags DROP CONSTRAINT IF EXISTS tags_name_key;
ALTER TABLE IF EXISTS ONLY public.session DROP CONSTRAINT IF EXISTS session_pkey;
ALTER TABLE IF EXISTS ONLY public.reports DROP CONSTRAINT IF EXISTS reports_pkey;
ALTER TABLE IF EXISTS ONLY public.ratings DROP CONSTRAINT IF EXISTS ratings_pkey;
ALTER TABLE IF EXISTS ONLY public.posts DROP CONSTRAINT IF EXISTS posts_pkey;
ALTER TABLE IF EXISTS ONLY public.post_tags DROP CONSTRAINT IF EXISTS post_tags_pkey;
ALTER TABLE IF EXISTS ONLY public.notifications DROP CONSTRAINT IF EXISTS notifications_pkey;
ALTER TABLE IF EXISTS ONLY public.notification_reports DROP CONSTRAINT IF EXISTS notification_reports_pkey;
ALTER TABLE IF EXISTS ONLY public.notification_ratings DROP CONSTRAINT IF EXISTS notification_ratings_pkey;
ALTER TABLE IF EXISTS ONLY public.notification_interests DROP CONSTRAINT IF EXISTS notification_interests_pkey;
ALTER TABLE IF EXISTS ONLY public.notification_follows DROP CONSTRAINT IF EXISTS notification_follows_pkey;
ALTER TABLE IF EXISTS ONLY public.notification_comments DROP CONSTRAINT IF EXISTS notification_comments_pkey;
ALTER TABLE IF EXISTS ONLY public.messages DROP CONSTRAINT IF EXISTS messages_pkey;
ALTER TABLE IF EXISTS ONLY public.media DROP CONSTRAINT IF EXISTS media_pkey;
ALTER TABLE IF EXISTS ONLY public.interests DROP CONSTRAINT IF EXISTS interests_pkey;
ALTER TABLE IF EXISTS ONLY public.follows DROP CONSTRAINT IF EXISTS follows_pkey;
ALTER TABLE IF EXISTS ONLY public.comments DROP CONSTRAINT IF EXISTS comments_pkey;
ALTER TABLE IF EXISTS ONLY public.collections DROP CONSTRAINT IF EXISTS collections_pkey;
ALTER TABLE IF EXISTS ONLY public.collection_items DROP CONSTRAINT IF EXISTS collection_items_pkey;
DROP TABLE IF EXISTS public.users;
DROP TABLE IF EXISTS public.tags;
DROP TABLE IF EXISTS public.session;
DROP TABLE IF EXISTS public.reports;
DROP TABLE IF EXISTS public.ratings;
DROP TABLE IF EXISTS public.posts;
DROP TABLE IF EXISTS public.post_tags;
DROP TABLE IF EXISTS public.notifications;
DROP TABLE IF EXISTS public.notification_reports;
DROP TABLE IF EXISTS public.notification_ratings;
DROP TABLE IF EXISTS public.notification_interests;
DROP TABLE IF EXISTS public.notification_follows;
DROP TABLE IF EXISTS public.notification_comments;
DROP TABLE IF EXISTS public.messages;
DROP TABLE IF EXISTS public.media;
DROP TABLE IF EXISTS public.interests;
DROP TABLE IF EXISTS public.follows;
DROP TABLE IF EXISTS public.comments;
DROP TABLE IF EXISTS public.collections;
DROP TABLE IF EXISTS public.collection_items;
-- *not* dropping schema, since initdb creates it
--
-- Name: public; Type: SCHEMA; Schema: -; Owner: postgres
--

-- *not* creating schema, since initdb creates it


ALTER SCHEMA public OWNER TO postgres;

--
-- Name: SCHEMA public; Type: COMMENT; Schema: -; Owner: postgres
--

COMMENT ON SCHEMA public IS '';


SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: collection_items; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.collection_items (
    collection_id integer NOT NULL,
    post_id integer NOT NULL,
    created_at timestamp without time zone NOT NULL
);


ALTER TABLE public.collection_items OWNER TO postgres;

--
-- Name: collections; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.collections (
    id integer NOT NULL,
    user_id integer NOT NULL,
    name character varying(80) NOT NULL,
    created_at timestamp without time zone NOT NULL,
    updated_at timestamp without time zone NOT NULL
);


ALTER TABLE public.collections OWNER TO postgres;

--
-- Name: collections_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

ALTER TABLE public.collections ALTER COLUMN id ADD GENERATED BY DEFAULT AS IDENTITY (
    SEQUENCE NAME public.collections_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: comments; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.comments (
    id integer NOT NULL,
    post_id integer NOT NULL,
    user_id integer NOT NULL,
    content text NOT NULL,
    status character varying(20) DEFAULT 'active'::character varying NOT NULL,
    created_at timestamp without time zone NOT NULL,
    updated_at timestamp without time zone NOT NULL
);


ALTER TABLE public.comments OWNER TO postgres;

--
-- Name: comments_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

ALTER TABLE public.comments ALTER COLUMN id ADD GENERATED BY DEFAULT AS IDENTITY (
    SEQUENCE NAME public.comments_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: follows; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.follows (
    follower_id integer NOT NULL,
    following_id integer NOT NULL,
    created_at timestamp without time zone NOT NULL,
    CONSTRAINT follows_no_self_follow_check CHECK ((follower_id <> following_id))
);


ALTER TABLE public.follows OWNER TO postgres;

--
-- Name: interests; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.interests (
    id integer NOT NULL,
    user_id integer NOT NULL,
    post_id integer NOT NULL,
    message text,
    created_at timestamp without time zone NOT NULL
);


ALTER TABLE public.interests OWNER TO postgres;

--
-- Name: interests_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

ALTER TABLE public.interests ALTER COLUMN id ADD GENERATED BY DEFAULT AS IDENTITY (
    SEQUENCE NAME public.interests_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: media; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.media (
    id integer NOT NULL,
    post_id integer NOT NULL,
    type character varying(20) NOT NULL,
    url character varying(255) NOT NULL,
    license character varying(30) NOT NULL,
    watermark_text character varying(100),
    created_at timestamp without time zone NOT NULL
);


ALTER TABLE public.media OWNER TO postgres;

--
-- Name: media_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

ALTER TABLE public.media ALTER COLUMN id ADD GENERATED BY DEFAULT AS IDENTITY (
    SEQUENCE NAME public.media_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: messages; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.messages (
    id integer NOT NULL,
    interest_id integer NOT NULL,
    sender_id integer NOT NULL,
    content text NOT NULL,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.messages OWNER TO postgres;

--
-- Name: messages_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

ALTER TABLE public.messages ALTER COLUMN id ADD GENERATED BY DEFAULT AS IDENTITY (
    SEQUENCE NAME public.messages_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: notification_comments; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.notification_comments (
    notification_id integer NOT NULL,
    comment_id integer NOT NULL
);


ALTER TABLE public.notification_comments OWNER TO postgres;

--
-- Name: notification_follows; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.notification_follows (
    notification_id integer NOT NULL,
    follower_id integer NOT NULL
);


ALTER TABLE public.notification_follows OWNER TO postgres;

--
-- Name: notification_interests; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.notification_interests (
    notification_id integer NOT NULL,
    interest_id integer NOT NULL
);


ALTER TABLE public.notification_interests OWNER TO postgres;

--
-- Name: notification_ratings; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.notification_ratings (
    notification_id integer NOT NULL,
    rating_id integer NOT NULL
);


ALTER TABLE public.notification_ratings OWNER TO postgres;

--
-- Name: notification_reports; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.notification_reports (
    notification_id integer NOT NULL,
    report_id integer NOT NULL
);


ALTER TABLE public.notification_reports OWNER TO postgres;

--
-- Name: notifications; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.notifications (
    id integer NOT NULL,
    user_id integer NOT NULL,
    actor_id integer,
    type character varying(30) NOT NULL,
    is_read boolean DEFAULT false NOT NULL,
    created_at timestamp without time zone NOT NULL
);


ALTER TABLE public.notifications OWNER TO postgres;

--
-- Name: notifications_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

ALTER TABLE public.notifications ALTER COLUMN id ADD GENERATED BY DEFAULT AS IDENTITY (
    SEQUENCE NAME public.notifications_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: post_tags; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.post_tags (
    post_id integer NOT NULL,
    tag_id integer NOT NULL
);


ALTER TABLE public.post_tags OWNER TO postgres;

--
-- Name: posts; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.posts (
    id integer NOT NULL,
    user_id integer NOT NULL,
    title character varying(120) NOT NULL,
    description text,
    comments_enabled boolean DEFAULT true NOT NULL,
    status character varying(20) DEFAULT 'active'::character varying NOT NULL,
    created_at timestamp without time zone NOT NULL,
    updated_at timestamp without time zone NOT NULL,
    CONSTRAINT posts_status_check CHECK (((status)::text = ANY ((ARRAY['active'::character varying, 'removed'::character varying])::text[])))
);


ALTER TABLE public.posts OWNER TO postgres;

--
-- Name: posts_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

ALTER TABLE public.posts ALTER COLUMN id ADD GENERATED BY DEFAULT AS IDENTITY (
    SEQUENCE NAME public.posts_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: ratings; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.ratings (
    id integer NOT NULL,
    post_id integer NOT NULL,
    user_id integer NOT NULL,
    points numeric(3,1) NOT NULL,
    created_at timestamp without time zone NOT NULL,
    CONSTRAINT ratings_points_check CHECK (((points >= (1)::numeric) AND (points <= (5)::numeric)))
);


ALTER TABLE public.ratings OWNER TO postgres;

--
-- Name: ratings_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

ALTER TABLE public.ratings ALTER COLUMN id ADD GENERATED BY DEFAULT AS IDENTITY (
    SEQUENCE NAME public.ratings_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: reports; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.reports (
    id integer NOT NULL,
    reporter_id integer NOT NULL,
    reported_user_id integer,
    post_id integer,
    comment_id integer,
    reason character varying(100) NOT NULL,
    description text,
    status character varying(20) DEFAULT 'pending'::character varying NOT NULL,
    created_at timestamp without time zone NOT NULL,
    updated_at timestamp without time zone NOT NULL,
    CONSTRAINT reports_status_check CHECK (((status)::text = ANY ((ARRAY['pending'::character varying, 'active'::character varying, 'dismissed'::character varying, 'resolved'::character varying, 'moderation_removed'::character varying, 'appeal_pending'::character varying, 'appeal_approved'::character varying, 'appeal_rejected'::character varying])::text[]))),
    CONSTRAINT reports_target_check CHECK (((post_id IS NOT NULL) OR (comment_id IS NOT NULL)))
);


ALTER TABLE public.reports OWNER TO postgres;

--
-- Name: reports_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

ALTER TABLE public.reports ALTER COLUMN id ADD GENERATED BY DEFAULT AS IDENTITY (
    SEQUENCE NAME public.reports_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: session; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.session (
    sid character varying NOT NULL,
    sess json NOT NULL,
    expire timestamp(6) without time zone NOT NULL
);


ALTER TABLE public.session OWNER TO postgres;

--
-- Name: tags; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.tags (
    id integer NOT NULL,
    name character varying(50) NOT NULL,
    created_at timestamp without time zone NOT NULL
);


ALTER TABLE public.tags OWNER TO postgres;

--
-- Name: tags_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

ALTER TABLE public.tags ALTER COLUMN id ADD GENERATED BY DEFAULT AS IDENTITY (
    SEQUENCE NAME public.tags_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: users; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.users (
    id integer NOT NULL,
    username character varying(50) NOT NULL,
    email character varying(100) NOT NULL,
    password character varying(255) NOT NULL,
    biography text,
    avatar_url character varying(255),
    avatar_storage_path character varying(255),
    role character varying(20) DEFAULT 'regular'::character varying NOT NULL,
    status character varying(20) DEFAULT 'active'::character varying NOT NULL,
    created_at timestamp without time zone NOT NULL,
    updated_at timestamp without time zone NOT NULL,
    CONSTRAINT users_role_check CHECK (((role)::text = ANY ((ARRAY['regular'::character varying, 'validator'::character varying])::text[]))),
    CONSTRAINT users_status_check CHECK (((status)::text = ANY ((ARRAY['active'::character varying, 'inactive'::character varying])::text[])))
);


ALTER TABLE public.users OWNER TO postgres;

--
-- Name: users_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

ALTER TABLE public.users ALTER COLUMN id ADD GENERATED BY DEFAULT AS IDENTITY (
    SEQUENCE NAME public.users_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Data for Name: collection_items; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.collection_items (collection_id, post_id, created_at) FROM stdin;
1	8	2026-05-22 16:30:00
1	7	2026-05-22 16:32:00
2	7	2026-05-22 16:35:00
2	6	2026-05-22 16:36:00
3	3	2026-05-22 16:38:00
3	1	2026-05-22 16:40:00
\.


--
-- Data for Name: collections; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.collections (id, user_id, name, created_at, updated_at) FROM stdin;
1	1	Paisajes favoritos	2026-05-22 16:20:00	2026-12-04 23:28:41.988
2	2	Inspiración urbana	2026-05-22 16:25:00	2026-12-04 23:28:41.99
3	3	Referencias para campañas	2026-05-22 16:28:00	2026-12-04 23:28:41.99
\.


--
-- Data for Name: comments; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.comments (id, post_id, user_id, content, status, created_at, updated_at) FROM stdin;
1	1	2	Muy buena composición, me gustó el encuadre y la calma que transmite.	active	2026-05-22 14:00:00	2026-12-04 23:28:41.975
2	3	3	La luz quedó excelente en esta toma y el fondo acompaña muy bien al sujeto.	active	2026-05-22 15:10:00	2026-12-04 23:28:41.976
3	5	4	Me interesa esta imagen como referencia visual para una campaña de objetos pequeños.	active	2026-05-22 16:10:00	2026-12-04 23:28:41.977
4	7	1	Gran contraste entre líneas, reflejos y cielo. La perspectiva quedó muy sólida.	active	2026-05-22 20:05:00	2026-12-04 23:28:41.978
\.


--
-- Data for Name: follows; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.follows (follower_id, following_id, created_at) FROM stdin;
2	1	2026-05-22 13:40:00
1	2	2026-05-22 13:45:00
3	4	2026-05-22 14:15:00
4	3	2026-05-22 14:18:00
\.


--
-- Data for Name: interests; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.interests (id, user_id, post_id, message, created_at) FROM stdin;
1	2	1	\N	2026-05-22 16:00:00
2	1	3	\N	2026-05-22 16:05:00
3	4	5	\N	2026-05-22 16:15:00
\.


--
-- Data for Name: media; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.media (id, post_id, type, url, license, watermark_text, created_at) FROM stdin;
1	1	image	/images/demo/paisaje-costero.webp	standard	ANA LEDESMA	2026-05-21 21:30:00
2	2	image	/images/demo/paisaje-serrano-neblina.webp	cc-by	ANA LEDESMA	2026-05-22 11:10:00
3	3	image	/images/demo/retrato-luz-natural.webp	standard	BRUNO	2026-05-22 12:15:00
4	4	image	/images/demo/documental-blanco-negro.webp	standard	BRUNO	2026-05-22 13:25:00
5	5	image	/images/demo/producto-editorial.webp	copyright	CLARA ESTUDIO	2026-05-22 14:40:00
6	6	image	/images/demo/retrato-estudio-editorial.webp	standard	CLARA ESTUDIO	2026-05-22 19:20:00
7	7	image	/images/demo/detalle-arquitectonico.webp	cc-by-nc	TOMAS	2026-05-22 19:45:00
8	8	image	/images/demo/naturaleza-serrana.webp	standard	TOMAS	2026-05-23 11:30:00
\.


--
-- Data for Name: messages; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.messages (id, interest_id, sender_id, content, created_at) FROM stdin;
\.


--
-- Data for Name: notification_comments; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.notification_comments (notification_id, comment_id) FROM stdin;
1	1
5	2
7	3
10	4
\.


--
-- Data for Name: notification_follows; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.notification_follows (notification_id, follower_id) FROM stdin;
3	2
8	4
\.


--
-- Data for Name: notification_interests; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.notification_interests (notification_id, interest_id) FROM stdin;
4	1
9	3
\.


--
-- Data for Name: notification_ratings; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.notification_ratings (notification_id, rating_id) FROM stdin;
2	2
6	3
11	4
\.


--
-- Data for Name: notification_reports; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.notification_reports (notification_id, report_id) FROM stdin;
\.


--
-- Data for Name: notifications; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.notifications (id, user_id, actor_id, type, is_read, created_at) FROM stdin;
1	1	2	comment	f	2026-05-22 14:00:00
2	1	4	rating	f	2026-05-22 14:08:00
3	1	2	follow	t	2026-05-22 13:40:00
4	1	2	interest	f	2026-05-22 16:00:00
5	2	3	comment	f	2026-05-22 15:10:00
6	2	1	rating	t	2026-05-22 15:15:00
7	3	4	comment	f	2026-05-22 16:10:00
8	3	4	follow	t	2026-05-22 14:18:00
9	3	4	interest	f	2026-05-22 16:15:00
10	4	1	comment	f	2026-05-22 20:05:00
11	4	3	rating	f	2026-05-22 20:12:00
\.


--
-- Data for Name: post_tags; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.post_tags (post_id, tag_id) FROM stdin;
1	2
1	4
2	2
2	4
3	1
3	3
4	3
4	7
5	5
5	8
6	8
6	1
7	6
7	3
8	4
8	2
\.


--
-- Data for Name: posts; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.posts (id, user_id, title, description, comments_enabled, status, created_at, updated_at) FROM stdin;
1	1	Atardecer en la costa	Serie capturada al final de la tarde con luz calida y un horizonte despejado.	t	active	2026-05-21 21:30:00	2026-12-04 23:28:41.964
2	1	Paisaje de montana	Vista abierta de la sierra despues de una manana fria y con neblina baja.	t	active	2026-05-22 11:10:00	2026-12-04 23:28:41.966
3	2	Retrato urbano en San Luis	Retrato espontaneo en vereda con textura de pared y contraste suave de tarde.	t	active	2026-05-22 12:15:00	2026-12-04 23:28:41.967
4	2	Texturas de mercado	Escena documental de mercado con puestos, carteles y circulacion cotidiana en blanco y negro.	t	active	2026-05-22 13:25:00	2026-12-04 23:28:41.968
5	3	Sesion de producto artesanal	Composicion de piezas ceramicas con fondo neutro para catalogo y campana digital.	t	active	2026-05-22 14:40:00	2026-12-04 23:28:41.968
6	3	Luz de estudio	Esquema de iluminacion continua para retrato editorial de perfil corto.	t	active	2026-05-22 19:20:00	2026-12-04 23:28:41.969
7	4	Arquitectura moderna	Lineas limpias, reflejos en vidrio y encuadre frontal de un edificio contemporaneo.	t	active	2026-05-22 19:45:00	2026-12-04 23:28:41.97
8	4	Naturaleza serrana	Recorrido visual entre senderos, vegetacion baja y luz lateral sobre la piedra.	t	active	2026-05-23 11:30:00	2026-12-04 23:28:41.97
\.


--
-- Data for Name: ratings; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.ratings (id, post_id, user_id, points, created_at) FROM stdin;
1	1	2	5.0	2026-05-22 14:05:00
2	1	4	4.0	2026-05-22 14:08:00
3	3	1	4.0	2026-05-22 15:15:00
4	7	3	5.0	2026-05-22 20:12:00
\.


--
-- Data for Name: reports; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.reports (id, reporter_id, reported_user_id, post_id, comment_id, reason, description, status, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: session; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.session (sid, sess, expire) FROM stdin;
\.


--
-- Data for Name: tags; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.tags (id, name, created_at) FROM stdin;
1	retrato	2026-05-21 21:31:00
2	paisaje	2026-05-21 21:32:00
3	urbana	2026-05-21 21:33:00
4	naturaleza	2026-05-21 21:34:00
5	producto	2026-05-21 21:35:00
6	arquitectura	2026-05-21 21:36:00
7	blanco-y-negro	2026-05-21 21:37:00
8	editorial	2026-05-21 21:38:00
\.


--
-- Data for Name: users; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.users (id, username, email, password, biography, avatar_url, avatar_storage_path, role, status, created_at, updated_at) FROM stdin;
1	ana_ledesma	ana.fotaza@test.com	$2b$10$09sgPBV91K8SlswrQYErcOF4VJb8lpKvku7wAxP/syeWtJbMtSr9y	Fotografa de paisaje y viajes, enfocada en luz natural y escenas costeras.	https://i.pravatar.cc/300?img=32	\N	regular	active	2026-05-20 13:00:00	2026-12-04 23:28:41.729
2	bruno_comunidad	bruno.fotaza@test.com	$2b$10$fN3KpPVd7v5tYz8UOjpaDOMVVAprrahGmPl.ZpL5N5q7e1QHuRuYK	Autor de retrato urbano y fotografia social con base en San Luis.	https://i.pravatar.cc/300?img=15	\N	regular	active	2026-05-20 13:10:00	2026-12-04 23:28:41.796
3	clara_estudio	clara.fotaza@test.com	$2b$10$/I0M4hzJf8RmtS4xn8mCXuHk.fYf1wLITpCR0yAKLzXLxEXX/AiHa	Trabaja entre estudio y fotografia de producto para marcas artesanales.	https://i.pravatar.cc/300?img=47	\N	regular	active	2026-05-20 13:20:00	2026-12-04 23:28:41.852
4	tomas_editorial	tomas.fotaza@test.com	$2b$10$1RpNB7vdZYspmCIU.25dX.bKNXPLr7RofVc79XLX2JPjjAhSCaIjC	Fotografo editorial y usuario validador con interes en retrato y arquitectura.	https://i.pravatar.cc/300?img=12	\N	validator	active	2026-05-20 13:30:00	2026-12-04 23:28:41.908
\.


--
-- Name: collections_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.collections_id_seq', 3, true);


--
-- Name: comments_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.comments_id_seq', 4, true);


--
-- Name: interests_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.interests_id_seq', 3, true);


--
-- Name: media_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.media_id_seq', 8, true);


--
-- Name: messages_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.messages_id_seq', 1, false);


--
-- Name: notifications_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.notifications_id_seq', 11, true);


--
-- Name: posts_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.posts_id_seq', 8, true);


--
-- Name: ratings_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.ratings_id_seq', 4, true);


--
-- Name: reports_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.reports_id_seq', 1, false);


--
-- Name: tags_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.tags_id_seq', 8, true);


--
-- Name: users_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.users_id_seq', 4, true);


--
-- Name: collection_items collection_items_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.collection_items
    ADD CONSTRAINT collection_items_pkey PRIMARY KEY (collection_id, post_id);


--
-- Name: collections collections_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.collections
    ADD CONSTRAINT collections_pkey PRIMARY KEY (id);


--
-- Name: comments comments_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.comments
    ADD CONSTRAINT comments_pkey PRIMARY KEY (id);


--
-- Name: follows follows_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.follows
    ADD CONSTRAINT follows_pkey PRIMARY KEY (follower_id, following_id);


--
-- Name: interests interests_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.interests
    ADD CONSTRAINT interests_pkey PRIMARY KEY (id);


--
-- Name: media media_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.media
    ADD CONSTRAINT media_pkey PRIMARY KEY (id);


--
-- Name: messages messages_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.messages
    ADD CONSTRAINT messages_pkey PRIMARY KEY (id);


--
-- Name: notification_comments notification_comments_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.notification_comments
    ADD CONSTRAINT notification_comments_pkey PRIMARY KEY (notification_id);


--
-- Name: notification_follows notification_follows_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.notification_follows
    ADD CONSTRAINT notification_follows_pkey PRIMARY KEY (notification_id);


--
-- Name: notification_interests notification_interests_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.notification_interests
    ADD CONSTRAINT notification_interests_pkey PRIMARY KEY (notification_id);


--
-- Name: notification_ratings notification_ratings_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.notification_ratings
    ADD CONSTRAINT notification_ratings_pkey PRIMARY KEY (notification_id);


--
-- Name: notification_reports notification_reports_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.notification_reports
    ADD CONSTRAINT notification_reports_pkey PRIMARY KEY (notification_id);


--
-- Name: notifications notifications_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.notifications
    ADD CONSTRAINT notifications_pkey PRIMARY KEY (id);


--
-- Name: post_tags post_tags_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.post_tags
    ADD CONSTRAINT post_tags_pkey PRIMARY KEY (post_id, tag_id);


--
-- Name: posts posts_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.posts
    ADD CONSTRAINT posts_pkey PRIMARY KEY (id);


--
-- Name: ratings ratings_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.ratings
    ADD CONSTRAINT ratings_pkey PRIMARY KEY (id);


--
-- Name: reports reports_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.reports
    ADD CONSTRAINT reports_pkey PRIMARY KEY (id);


--
-- Name: session session_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.session
    ADD CONSTRAINT session_pkey PRIMARY KEY (sid);


--
-- Name: tags tags_name_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tags
    ADD CONSTRAINT tags_name_key UNIQUE (name);


--
-- Name: tags tags_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tags
    ADD CONSTRAINT tags_pkey PRIMARY KEY (id);


--
-- Name: users users_email_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_email_key UNIQUE (email);


--
-- Name: users users_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_pkey PRIMARY KEY (id);


--
-- Name: users users_username_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_username_key UNIQUE (username);


--
-- Name: IDX_session_expire; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "IDX_session_expire" ON public.session USING btree (expire);


--
-- Name: interests_user_id_post_id_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX interests_user_id_post_id_idx ON public.interests USING btree (user_id, post_id);


--
-- Name: ratings_post_id_user_id_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX ratings_post_id_user_id_idx ON public.ratings USING btree (post_id, user_id);


--
-- Name: collection_items collection_items_collection_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.collection_items
    ADD CONSTRAINT collection_items_collection_id_fkey FOREIGN KEY (collection_id) REFERENCES public.collections(id) DEFERRABLE;


--
-- Name: collection_items collection_items_post_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.collection_items
    ADD CONSTRAINT collection_items_post_id_fkey FOREIGN KEY (post_id) REFERENCES public.posts(id) DEFERRABLE;


--
-- Name: collections collections_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.collections
    ADD CONSTRAINT collections_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) DEFERRABLE;


--
-- Name: comments comments_post_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.comments
    ADD CONSTRAINT comments_post_id_fkey FOREIGN KEY (post_id) REFERENCES public.posts(id) DEFERRABLE;


--
-- Name: comments comments_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.comments
    ADD CONSTRAINT comments_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) DEFERRABLE;


--
-- Name: follows follows_follower_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.follows
    ADD CONSTRAINT follows_follower_id_fkey FOREIGN KEY (follower_id) REFERENCES public.users(id) DEFERRABLE;


--
-- Name: follows follows_following_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.follows
    ADD CONSTRAINT follows_following_id_fkey FOREIGN KEY (following_id) REFERENCES public.users(id) DEFERRABLE;


--
-- Name: interests interests_post_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.interests
    ADD CONSTRAINT interests_post_id_fkey FOREIGN KEY (post_id) REFERENCES public.posts(id) DEFERRABLE;


--
-- Name: interests interests_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.interests
    ADD CONSTRAINT interests_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) DEFERRABLE;


--
-- Name: media media_post_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.media
    ADD CONSTRAINT media_post_id_fkey FOREIGN KEY (post_id) REFERENCES public.posts(id) DEFERRABLE;


--
-- Name: messages messages_interest_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.messages
    ADD CONSTRAINT messages_interest_id_fkey FOREIGN KEY (interest_id) REFERENCES public.interests(id) DEFERRABLE;


--
-- Name: messages messages_sender_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.messages
    ADD CONSTRAINT messages_sender_id_fkey FOREIGN KEY (sender_id) REFERENCES public.users(id) DEFERRABLE;


--
-- Name: notification_comments notification_comments_comment_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.notification_comments
    ADD CONSTRAINT notification_comments_comment_id_fkey FOREIGN KEY (comment_id) REFERENCES public.comments(id) DEFERRABLE;


--
-- Name: notification_comments notification_comments_notification_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.notification_comments
    ADD CONSTRAINT notification_comments_notification_id_fkey FOREIGN KEY (notification_id) REFERENCES public.notifications(id) DEFERRABLE;


--
-- Name: notification_follows notification_follows_follower_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.notification_follows
    ADD CONSTRAINT notification_follows_follower_id_fkey FOREIGN KEY (follower_id) REFERENCES public.users(id) DEFERRABLE;


--
-- Name: notification_follows notification_follows_notification_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.notification_follows
    ADD CONSTRAINT notification_follows_notification_id_fkey FOREIGN KEY (notification_id) REFERENCES public.notifications(id) DEFERRABLE;


--
-- Name: notification_interests notification_interests_interest_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.notification_interests
    ADD CONSTRAINT notification_interests_interest_id_fkey FOREIGN KEY (interest_id) REFERENCES public.interests(id) DEFERRABLE;


--
-- Name: notification_interests notification_interests_notification_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.notification_interests
    ADD CONSTRAINT notification_interests_notification_id_fkey FOREIGN KEY (notification_id) REFERENCES public.notifications(id) DEFERRABLE;


--
-- Name: notification_ratings notification_ratings_notification_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.notification_ratings
    ADD CONSTRAINT notification_ratings_notification_id_fkey FOREIGN KEY (notification_id) REFERENCES public.notifications(id) DEFERRABLE;


--
-- Name: notification_ratings notification_ratings_rating_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.notification_ratings
    ADD CONSTRAINT notification_ratings_rating_id_fkey FOREIGN KEY (rating_id) REFERENCES public.ratings(id) DEFERRABLE;


--
-- Name: notification_reports notification_reports_notification_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.notification_reports
    ADD CONSTRAINT notification_reports_notification_id_fkey FOREIGN KEY (notification_id) REFERENCES public.notifications(id) DEFERRABLE;


--
-- Name: notification_reports notification_reports_report_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.notification_reports
    ADD CONSTRAINT notification_reports_report_id_fkey FOREIGN KEY (report_id) REFERENCES public.reports(id) DEFERRABLE;


--
-- Name: notifications notifications_actor_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.notifications
    ADD CONSTRAINT notifications_actor_id_fkey FOREIGN KEY (actor_id) REFERENCES public.users(id) DEFERRABLE;


--
-- Name: notifications notifications_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.notifications
    ADD CONSTRAINT notifications_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) DEFERRABLE;


--
-- Name: post_tags post_tags_post_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.post_tags
    ADD CONSTRAINT post_tags_post_id_fkey FOREIGN KEY (post_id) REFERENCES public.posts(id) DEFERRABLE;


--
-- Name: post_tags post_tags_tag_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.post_tags
    ADD CONSTRAINT post_tags_tag_id_fkey FOREIGN KEY (tag_id) REFERENCES public.tags(id) DEFERRABLE;


--
-- Name: posts posts_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.posts
    ADD CONSTRAINT posts_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) DEFERRABLE;


--
-- Name: ratings ratings_post_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.ratings
    ADD CONSTRAINT ratings_post_id_fkey FOREIGN KEY (post_id) REFERENCES public.posts(id) DEFERRABLE;


--
-- Name: ratings ratings_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.ratings
    ADD CONSTRAINT ratings_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) DEFERRABLE;


--
-- Name: reports reports_comment_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.reports
    ADD CONSTRAINT reports_comment_id_fkey FOREIGN KEY (comment_id) REFERENCES public.comments(id) DEFERRABLE;


--
-- Name: reports reports_post_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.reports
    ADD CONSTRAINT reports_post_id_fkey FOREIGN KEY (post_id) REFERENCES public.posts(id) DEFERRABLE;


--
-- Name: reports reports_reported_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.reports
    ADD CONSTRAINT reports_reported_user_id_fkey FOREIGN KEY (reported_user_id) REFERENCES public.users(id) DEFERRABLE;


--
-- Name: reports reports_reporter_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.reports
    ADD CONSTRAINT reports_reporter_id_fkey FOREIGN KEY (reporter_id) REFERENCES public.users(id) DEFERRABLE;


--
-- Name: SCHEMA public; Type: ACL; Schema: -; Owner: postgres
--

REVOKE USAGE ON SCHEMA public FROM PUBLIC;


--
-- PostgreSQL database dump complete
--

\unrestrict 88QH15AItEz17CLAnEiiqs9NPxUPjcl2HGarYQ5UYMt5Mcw7h2la5QdxlTgumOA

