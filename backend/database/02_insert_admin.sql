INSERT INTO organizations (id, name, plan, status)
VALUES (1, 'AI20K Org', 'pro', 'active')
ON CONFLICT (id) DO NOTHING;

INSERT INTO users (organization_id, full_name, email, password_hash, role, status)
VALUES (1, 'Admin AI20K', 'admin@ai20k.com', '$2b$10$DZZT1yLVkna/qna6ZoWKaulV00oimQfaZuUY130RMsHFz4hHQtaPO', 'admin', 'active')
ON CONFLICT (email) DO NOTHING;
