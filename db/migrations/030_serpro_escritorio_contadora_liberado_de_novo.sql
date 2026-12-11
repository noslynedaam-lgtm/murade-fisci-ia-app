-- 11/12/2026: a liberação por inteiro do escritório da contadora do dono (migração 020) tinha perdido o login do Fiscal
-- ('muradassessoriacontabil@hotmail.com'); só sobrou 'muradassessoriacontabil', que o Fiscal nunca manda. Resultado: o PGDAS-D zerado
-- da Solluti ficou travado com "Sem autorização para consultar o Serpro". Volta o login do Fiscal. O dono continua podendo travar
-- de novo pelo painel (Liberação do Serpro), que apaga esta linha.
INSERT INTO fiscoia.serpro_office_release (login) VALUES ('muradassessoriacontabil@hotmail.com') ON CONFLICT DO NOTHING;
