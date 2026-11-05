import { bumpContentVersion, getDb } from './db';

export function audit(user, action, entity, entityId, summary) {
  getDb().prepare('INSERT INTO audit (user_name, action, entity, entity_id, summary) VALUES (?, ?, ?, ?, ?)')
    .run(user?.name ?? null, action, entity, entityId == null ? null : String(entityId), summary ? String(summary).slice(0, 300) : null);
}

/** Sayt kontentini o'zgartirgan amal: jurnalga yoziladi va sayt keshi yangilanadi */
export function contentChanged(user, action, entity, entityId, summary) {
  bumpContentVersion();
  audit(user, action, entity, entityId, summary);
}
