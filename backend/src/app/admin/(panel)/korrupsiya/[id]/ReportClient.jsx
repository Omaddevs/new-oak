'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Icon, LoadState, api, useFeedback } from '@/components/ui';
import { CATEGORY, EVENT_LABEL, LEADER, STATUS, STATUSES, SUBJECT, TEXT_LIMITS } from '@/lib/corruption-meta';
import { fmtDate, fmtDateTime, fmtSize } from '@/lib/format';
import { Gate, SecureBar, StatusPill, useCorr } from '../shared';

const EVENT_ICON = {
  created: 'plus', legacy: 'archive', view: 'eye', status: 'progress', note: 'edit', reply: 'send',
  reporter_message: 'forum', file_download: 'download',
};

function Fact({ label, value, mono }) {
  return (
    <div className="kx-fact">
      <dt>{label}</dt>
      <dd className={mono ? 'is-mono' : ''}>{value || <span className="kx-muted">Körsatilmagan</span>}</dd>
    </div>
  );
}

/** Xabar beruvchi bilan muloqot: javoblar va qo'shimcha ma'lumotlar */
function Thread({ events }) {
  const items = events.filter((e) => e.kind === 'reply' || e.kind === 'reporter_message');
  if (!items.length) return <p className="kx-muted kx-thread__empty">Hali muloqot yöq. Javobingizni xabar beruvçi holat sahifasida raqam va maxfiy kod bilan köradi.</p>;
  return (
    <ol className="kx-thread">
      {items.map((e) => (
        <li key={e.id} className={e.kind === 'reply' ? 'is-out' : 'is-in'}>
          <span className="kx-thread__who">{e.kind === 'reply' ? `${e.actor} · OAK javobi` : 'Xabar beruvçi'}</span>
          <p>{e.data?.text}</p>
          <time>{fmtDateTime(e.at)}</time>
        </li>
      ))}
    </ol>
  );
}

function Journal({ events, integrity }) {
  return (
    <section className="kx-card">
      <header className="kx-card__head">
        <h2><Icon name="audit" />Özgarmas jurnal</h2>
        <small>{events.length} ta yozuv</small>
      </header>
      <div className={`kx-integrity ${integrity.ok ? 'is-ok' : 'is-bad'}`}>
        <Icon name={integrity.ok ? 'shield' : 'alert'} />
        <div>
          <b>{integrity.ok ? 'Jurnal yaxlitligi tasdiqlandi' : 'Diqqat: jurnal yaxlitligi buzilgan!'}</b>
          <small>{integrity.ok ? 'HMAC zanjiri butun: birorta yozuv özgartirilmagan va öçirilmagan' : `Buzilgan yozuv: №${integrity.brokenAt}. Xavfsizlik xizmatiga xabar bering.`}</small>
        </div>
      </div>
      <ol className="kx-journal">
        {[...events].reverse().map((e) => (
          <li key={e.id} className={`kx-journal__item kx-journal__item--${e.kind}`}>
            <span className="kx-journal__ic"><Icon name={EVENT_ICON[e.kind] ?? 'dot'} /></span>
            <div>
              <b>{EVENT_LABEL[e.kind] ?? e.kind}{e.kind === 'status' && e.data && <> → {STATUS[e.data.to]?.label}</>}</b>
              {e.kind === 'status' && e.data?.comment && <p>{e.data.comment}</p>}
              {e.kind === 'note' && <p>{e.data?.text}</p>}
              {e.kind === 'file_download' && <p>{e.data?.name}</p>}
              {e.kind === 'legacy' && e.data?.note && <p>Eski izoh: {e.data.note}</p>}
              <small>{e.actor ?? 'Tizim'} · {fmtDateTime(e.at)}{e.public && ' · xabar beruvçiga körinadi'}</small>
              <code title="Zanjir xeşi">#{e.hash}</code>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

export default function ReportClient({ id }) {
  const router = useRouter();
  const { toast, confirm } = useFeedback();
  const { data, loading, error, locked, reload } = useCorr(`/corruption/${id}`);
  const [status, setStatus] = useState('');
  const [comment, setComment] = useState('');
  const [note, setNote] = useState('');
  const [reply, setReply] = useState('');
  const [busy, setBusy] = useState('');

  if (locked) return <Gate onUnlocked={reload} />;
  const r = data?.report;
  const b = r?.body ?? {};

  const send = async (kind, body, done) => {
    setBusy(kind);
    try {
      await api(`/corruption/${id}`, { method: 'PATCH', body });
      done();
      toast('Saqlandi va jurnalga yozildi');
      reload();
      router.refresh();
    } catch (err) { toast(err.message, 'err'); }
    setBusy('');
  };

  const saveStatus = async (e) => {
    e.preventDefault();
    const s = STATUS[status];
    const ok = await confirm({
      title: `Holat: ${s.label}`,
      text: `Xabar beruvçi yangi holatni köradi. Sabab jurnalga yoziladi va keyin özgartirib bölmaydi.`,
      action: 'Tasdiqlaş',
    });
    if (ok) send('status', { status, comment }, () => { setStatus(''); setComment(''); });
  };

  const sendReply = async (e) => {
    e.preventDefault();
    const ok = await confirm({ title: 'Xabar beruvçiga javob', text: 'Javob holat sahifasida körinadi va keyin özgartirib yoki öçirib bölmaydi.', action: 'Yuboriş' });
    if (ok) send('reply', { reply }, () => setReply(''));
  };

  return (
    <div className="kx">
      <SecureBar onLocked={() => { router.refresh(); reload(); }} />
      <Link href="/admin/korrupsiya" className="a-head__back"><Icon name="back" />Barça xabarlar</Link>

      <LoadState loading={loading} error={error} onRetry={reload} empty={!r}>
        {r && (
          <>
            <header className="kx-hero">
              <div className="kx-hero__main">
                <span className="kx-eyebrow">Korrupsiya haqida xabar</span>
                <h1><code>{r.ref}</code></h1>
                <div className="kx-hero__tags">
                  <StatusPill status={r.status} />
                  <span className={`kx-tag ${r.anonymous ? 'kx-tag--anon' : 'kx-tag--id'}`}><Icon name={r.anonymous ? 'eyeOff' : 'user'} />{r.anonymous ? 'Anonim' : 'Şaxsi ma’lumotlari bilan'}</span>
                  {r.leadership !== 'no' && <span className="kx-tag kx-tag--lead"><Icon name="alert" />{LEADER[r.leadership]?.label}</span>}
                  {r.source === 'legacy' && <span className="kx-tag">Eski formadan köçirilgan</span>}
                </div>
              </div>
              <dl className="kx-hero__meta">
                <div><dt>Kelib tuşgan</dt><dd>{fmtDateTime(r.createdAt)}</dd></div>
                <div><dt>Oxirgi özgariş</dt><dd>{fmtDateTime(r.updatedAt)}</dd></div>
              </dl>
            </header>

            {r.leadership !== 'no' && (
              <div className="kx-note kx-note--bad" role="note">
                <Icon name="alert" />
                <p><b>Rahbariyatga oid xabar.</b> Mustaqil antikorrupsiya mas’uli körib çiqadi. Xabar mazmunini tilga olingan rahbarlarga va ularning qöl ostidagi xodimlarga yetkazmang. Zarur bölsa, Korrupsiyaga qarşi kuraşiş agentligiga yuboring.</p>
              </div>
            )}

            <div className="kx-detail">
              <div className="kx-detail__main">
                <section className="kx-card">
                  <header className="kx-card__head"><h2><Icon name="info" />Holat tafsilotlari</h2></header>
                  <dl className="kx-facts">
                    <Fact label="Nima sodir böldi" value={CATEGORY[r.category]?.label} />
                    <Fact label="Kim tomonidan" value={SUBJECT[r.subject]?.label} />
                    <Fact label="Taşkilot yoki ilmiy kengaş" value={b.organization} />
                    <Fact label="Aloqador şaxs" value={b.person} />
                    <Fact label="Sodir bölgan sana" value={b.date && fmtDate(b.date)} />
                    <Fact label="Talab qilingan / berilgan mablağ" value={b.amount && `${b.amount} ${b.currency ?? ''}`} mono />
                  </dl>
                  <h3 className="kx-sub">Holatning batafsil bayoni</h3>
                  <div className="kx-body">{b.error ? <span className="kx-muted">Şifrni oçib bölmadi: {b.error}</span> : b.description}</div>
                </section>

                <section className="kx-card">
                  <header className="kx-card__head"><h2><Icon name="user" />Xabar beruvçi</h2></header>
                  {r.anonymous ? (
                    <p className="kx-anon"><Icon name="eyeOff" />Anonim xabar. Ism, telefon, e-poçta, IP manzil va qurilma ma’lumotlari söralmagan va saqlanmagan. Boğlaniş faqat holat sahifasidagi javob orqali.</p>
                  ) : (
                    <dl className="kx-facts">
                      <Fact label="F.I.Ş." value={b.name} />
                      <Fact label="Telefon" value={b.phone && <a href={`tel:${String(b.phone).replace(/[^\d+]/g, '')}`}>{b.phone}</a>} />
                      <Fact label="E-poçta" value={b.email && <a href={`mailto:${b.email}`}>{b.email}</a>} />
                      {b.address && <Fact label="Manzil" value={b.address} />}
                    </dl>
                  )}
                </section>

                <section className="kx-card">
                  <header className="kx-card__head"><h2><Icon name="file" />Tasdiqlovçi materiallar</h2><small>{r.files.length} ta</small></header>
                  {r.files.length ? (
                    <ul className="kx-files">
                      {r.files.map((f) => (
                        <li key={f.id}>
                          <span className="kx-files__ic"><Icon name={f.mime.startsWith('image/') ? 'image' : f.mime.startsWith('video/') ? 'video' : f.mime.startsWith('audio/') ? 'audio' : 'file'} /></span>
                          <span className="kx-files__text">
                            <b>{f.name}</b>
                            <small>{fmtSize(f.size)} · SHA-256 <code title={f.sha256}>{f.sha256.slice(0, 16)}…</code>{f.cleaned && ' · metama’lumot tozalangan'}</small>
                          </span>
                          <a className="a-btn a-btn--ghost a-btn--sm" href={`/api/admin/corruption/${r.id}/files/${f.id}`} onClick={() => setTimeout(reload, 800)}><Icon name="download" />Yuklab oliş</a>
                        </li>
                      ))}
                    </ul>
                  ) : <p className="kx-muted">Fayl biriktirilmagan.</p>}
                  {r.files.length > 0 && <p className="kx-hint"><Icon name="lock" />Fayllar diskda şifrlangan. Har bir yuklab oliş jurnalga yoziladi. Begona fayllarni internetga ulanmagan kompyuterda oçiş tavsiya etiladi.</p>}
                </section>

                <section className="kx-card">
                  <header className="kx-card__head"><h2><Icon name="forum" />Xabar beruvçi bilan muloqot</h2></header>
                  <Thread events={r.events} />
                  <form className="kx-reply" onSubmit={sendReply}>
                    <label htmlFor="kx-reply">Javob yoziş <small>xabar beruvçi holat sahifasida köradi</small></label>
                    <textarea id="kx-reply" rows={3} value={reply} maxLength={TEXT_LIMITS.message} onChange={(e) => setReply(e.target.value)} placeholder="Masalan: Xabaringiz örganilmoqda. Qöşimça dalil bölsa, şu sahifa orqali yuboring." />
                    <div className="kx-reply__foot">
                      <small>Xodim ismi xabar beruvçiga körsatilmaydi</small>
                      <button type="submit" className="a-btn" disabled={!reply.trim() || busy === 'reply'}><Icon name={busy === 'reply' ? 'spin' : 'send'} spin={busy === 'reply'} />Yuboriş</button>
                    </div>
                  </form>
                </section>
              </div>

              <aside className="kx-detail__side">
                <section className="kx-card">
                  <header className="kx-card__head"><h2><Icon name="progress" />Körib çiqiş</h2></header>
                  <form onSubmit={saveStatus} className="kx-status">
                    <div className="kx-status__opts" role="radiogroup" aria-label="Yangi holat">
                      {STATUSES.map((s) => (
                        <button key={s.key} type="button" role="radio" aria-checked={status === s.key} disabled={s.key === r.status}
                          className={`kx-status__opt kx-status__opt--${s.tone}${status === s.key ? ' is-on' : ''}${s.key === r.status ? ' is-current' : ''}`}
                          onClick={() => setStatus(s.key)}>
                          <Icon name={s.icon} /><span><b>{s.label}</b><small>{s.key === r.status ? 'joriy holat' : s.hint}</small></span>
                        </button>
                      ))}
                    </div>
                    {status && (
                      <>
                        <label htmlFor="kx-comment">Sabab va asos <em>*</em></label>
                        <textarea id="kx-comment" rows={3} value={comment} maxLength={1000} onChange={(e) => setComment(e.target.value)} placeholder="Masalan: dalillar yetarli, xizmat tekşiruvi boşlandi (buyruq №…)" />
                        <button type="submit" className="a-btn a-btn--block" disabled={comment.trim().length < 5 || busy === 'status'}><Icon name={busy === 'status' ? 'spin' : 'check'} spin={busy === 'status'} />Holatni özgartiriş</button>
                      </>
                    )}
                  </form>
                </section>

                <section className="kx-card">
                  <header className="kx-card__head"><h2><Icon name="edit" />Ichki izoh</h2><small>faqat panelda</small></header>
                  <form className="kx-reply" onSubmit={(e) => { e.preventDefault(); send('note', { note }, () => setNote('')); }}>
                    <textarea rows={3} value={note} maxLength={TEXT_LIMITS.note} onChange={(e) => setNote(e.target.value)} placeholder="Örganiş natijalari, kelişilgan qadamlar…" aria-label="Ichki izoh" />
                    <button type="submit" className="a-btn a-btn--ghost a-btn--block" disabled={!note.trim() || busy === 'note'}><Icon name={busy === 'note' ? 'spin' : 'plus'} spin={busy === 'note'} />Jurnalga qöşiş</button>
                  </form>
                </section>

                <Journal events={r.events} integrity={r.integrity} />
              </aside>
            </div>
          </>
        )}
      </LoadState>
    </div>
  );
}
