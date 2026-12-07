UPDATE apikey
SET permissions = '{"contact":["create","read","update","delete","import","export"],"list":["create","read","update","delete"],"segment":["create","read","update","delete"],"topic":["create","read","update","delete"],"template":["create","read","update","delete"],"broadcast":["create","read","update","delete","send"],"transactional":["read","send"],"suppression":["create","read","delete"],"webhook":["create","read","update","delete"],"analytics":["read"],"log":["read"],"settings":["read"]}'
WHERE CASE
  WHEN pg_input_is_valid(permissions, 'jsonb') THEN permissions::jsonb = '{"contact":["create","read","update","delete","import","export"],"list":["create","read","update","delete"],"segment":["read"],"topic":["read"],"template":["create","read","update","delete"],"broadcast":["create","read","update","delete","send"],"transactional":["read","send"],"suppression":["read"]}'::jsonb
  ELSE false
END;
