PRAGMA foreign_keys=ON;
CREATE TABLE schools(id TEXT PRIMARY KEY, name TEXT NOT NULL);
CREATE TABLE members(id TEXT PRIMARY KEY, school TEXT NOT NULL REFERENCES schools,
 role TEXT NOT NULL CHECK(role IN ('Docente','Administrador','Directivo','Estudiante','Bedelía','Secretaría')), UNIQUE(id,school));
CREATE TABLE courses(id TEXT PRIMARY KEY, school TEXT NOT NULL REFERENCES schools, career TEXT NOT NULL, name TEXT NOT NULL, teacher TEXT NOT NULL, UNIQUE(id,school), FOREIGN KEY(teacher,school) REFERENCES members(id,school));
CREATE TABLE enrollment(id TEXT PRIMARY KEY, school TEXT NOT NULL, course TEXT NOT NULL, pupil TEXT NOT NULL, label TEXT NOT NULL, situation TEXT NOT NULL, UNIQUE(course,pupil), FOREIGN KEY(course,school) REFERENCES courses(id,school), FOREIGN KEY(pupil,school) REFERENCES members(id,school));
-- El piloto tiene una sola evaluación por inscripción. Un borrado deja la versión.
CREATE TABLE results(id TEXT PRIMARY KEY REFERENCES enrollment, value REAL CHECK(value BETWEEN 0 AND 10), version INTEGER NOT NULL CHECK(version>0), deleted INTEGER NOT NULL CHECK(deleted IN (0,1)), CHECK(deleted=(value IS NULL)));
CREATE TABLE operations(actor TEXT NOT NULL REFERENCES members, op TEXT NOT NULL, record TEXT NOT NULL REFERENCES enrollment, digest TEXT NOT NULL, version INTEGER NOT NULL, at TEXT NOT NULL, PRIMARY KEY(actor,op));
CREATE TRIGGER no_update BEFORE UPDATE ON operations BEGIN SELECT RAISE(ABORT,'Historial protegido'); END;
CREATE TRIGGER no_delete BEFORE DELETE ON operations BEGIN SELECT RAISE(ABORT,'Historial protegido'); END;
INSERT INTO schools VALUES ('n','Instituto Norte'),('s','Instituto Sur');
INSERT INTO members VALUES ('Docente','n','Docente'),('Otro docente','n','Docente'),('Administrador','n','Administrador'),('Directivo','n','Directivo'),('Estudiante A','n','Estudiante'),('Estudiante B','n','Estudiante'),('Secretaría','n','Secretaría'),('Bedelía','n','Bedelía'),('Docente Sur','s','Docente'),('Estudiante C','s','Estudiante');
INSERT INTO courses VALUES ('f','n','Ciencias','Física','Docente'),('m','n','Ciencias','Matemática','Otro docente'),('e','s','Energía','Estadística','Docente Sur');
INSERT INTO enrollment VALUES ('a','n','f','Estudiante A','Persona Alfa','Activo'),('b','n','f','Estudiante B','Persona Beta','Activo'),('c','n','m','Estudiante B','Persona Beta','Baja'),('d','s','e','Estudiante C','Persona Delta','Activo');
INSERT INTO results VALUES ('a',7,1,0),('b',0,1,0),('d',8,1,0);