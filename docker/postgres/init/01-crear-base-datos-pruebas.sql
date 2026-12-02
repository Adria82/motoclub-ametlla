-- S'executa una sola vegada, quan el contenidor inicialitza un volum buit,
-- amb l'usuari POSTGRES_USER, que queda com a propietari de la base de dades.
--
-- Crea la base de dades dels tests amb PostgreSQL. El seu nom acaba en
-- `_pruebas`, condició que exigeixen els tests per no tocar mai la base de
-- dades de desenvolupament (backend/tests/conftest.py).
--
-- És SQL i no un script de shell perquè no depengui dels finals de línia
-- (Git pot convertir-los a CRLF a Windows).
CREATE DATABASE motoclub_pruebas;
