'use client';

import { useEffect, useState } from 'react';
import { Icon, LoadState, PageHead, api, useFeedback, useLoad } from '@/components/ui';
import {
  CERT, COMPETENCES, COMPETENCE_LEVEL, COUNTRY, DEGREE, EDU_LEVEL, EVAL_FORMAT, EVAL_LEVEL, EXPERIENCE, FILE_KINDS, GENDER,
  LANGUAGE, LANG_LEVEL, METRICS, MONTHS, ORG_TYPE, POSITION, PROJECTS, PUBLICATIONS, SCIENCE_FIELD, STATUS, STATUSES, TITLE,
} from '@/lib/expert-meta';
import { fmtDate, fmtDateTime, fmtSize } from '@/lib/format';
import { ExpertStatus } from '../shared';
import '../ekspertlar.css';

const dash = (v) => (v === null || v === undefined || v === '' ? '—' : v);
const country = (c) => COUNTRY[c]?.label ?? dash(c);
const EVENT = { created: 'Ariza yuborildi', status: 'Holat özgardi', note: 'Ariza beruvçiga izoh', comment: 'Içki izoh' };

function Section({ n, title, children }) {
  return (
    <section className="a-card ex-sec">
      <header className="a-card__head"><h2><span className="ex-sec__n">{String(n).padStart(2, '0')}</span>{title}</h2></header>
      <div className="a-card__body">{children}</div>
    </section>
  );
}

function Rows({ items }) {
  return (
    <dl className="ex-dl">
      {items.filter(Boolean).map(([k, v]) => (
        <div key={k}><dt>{k}</dt><dd>{dash(v)}</dd></div>
      ))}
    </dl>
  );
}

function Ext({ href, children }) {
  if (!href) return '—';
  return <a href={href} target="_blank" rel="noopener noreferrer nofollow" className="ex-link">{children ?? href}<Icon name="external" /></a>;
}

function Files({ app, slot }) {
  const list = app.files.filter((f) => (slot ? f.slot === slot : true));
  if (!list.length) return <span className="ex-muted">Yuklanmagan</span>;
  return (
    <ul className="ex-files">
      {list.map((f) => (
        <li key={f.id}>
          <a href={`/api/admin/experts/${app.id}/files/${f.id}`} download>
            <Icon name="file" /><span><b>{FILE_KINDS[f.kind]?.label ?? f.kind}</b><small>{f.name} · {fmtSize(f.size)}</small></span><Icon name="download" />
          </a>
        </li>
      ))}
    </ul>
  );
}

function Review({ app, onSaved }) {
  const { toast } = useFeedback();
  const [status, setStatus] = useState(app.status);
  const [note, setNote] = useState(app.note);
  const [internal, setInternal] = useState('');
  const [saving, setSaving] = useState(false);
  useEffect(() => { setStatus(app.status); setNote(app.note); }, [app]);
  const dirty = status !== app.status || note !== app.note || internal.trim();

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const out = await api(`/experts/${app.id}`, { method: 'PATCH', body: { status, note, internal } });
      setInternal('');
      onSaved(out.application);
      toast('Saqlandi');
    } catch (err) {
      toast(err.message, 'err');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form className="a-card ex-review" onSubmit={save}>
      <header className="a-card__head"><h2>Körib çiqiş</h2></header>
      <div className="a-card__body">
        <div className="ex-statuses" role="radiogroup" aria-label="Holat">
          {STATUSES.map((s) => (
            <label key={s.value} className={`ex-st ex-st--${s.tone}${status === s.value ? ' is-on' : ''}`}>
              <input type="radio" name="status" value={s.value} checked={status === s.value} onChange={() => setStatus(s.value)} />
              <Icon name={s.icon} /><span><b>{s.label}</b><small>{s.hint}</small></span>
            </label>
          ))}
        </div>
        <div className="a-field">
          <label htmlFor="ex-note">Ariza beruvçiga körinadigan izoh</label>
          <textarea id="ex-note" rows={3} maxLength={2000} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Masalan: diplom nusxasini aniqroq formatda yuboring" />
          <small>“Ariza holati” bölimida raqam va kod bilan körinadi</small>
        </div>
        <div className="a-field">
          <label htmlFor="ex-int">Içki izoh (faqat panelda)</label>
          <textarea id="ex-int" rows={2} maxLength={2000} value={internal} onChange={(e) => setInternal(e.target.value)} />
        </div>
        <button type="submit" className="a-btn a-btn--block" disabled={saving || !dirty}>
          <Icon name={saving ? 'spin' : 'check'} spin={saving} />{saving ? 'Saqlanmoqda…' : 'Saqlaş'}
        </button>
      </div>
    </form>
  );
}

export default function ExpertClient({ id }) {
  const { data, error, loading, reload } = useLoad(`/experts/${id}`);
  const [app, setApp] = useState(null);
  useEffect(() => { if (data?.application) setApp(data.application); }, [data]);

  if (!app) {
    return <LoadState loading={loading} error={error} empty={!app} onRetry={reload}>{null}</LoadState>;
  }
  const d = app.data;
  const p = d.personal;
  const cur = d.work.current;
  const deg = d.education.degree;
  const tit = d.education.title;
  const sp = d.specialty;
  const res = d.results;
  const cp = d.competence;
  const photo = app.files.find((f) => f.kind === 'photo');

  return (
    <div className="ex ex-detail">
      <PageHead title={[p.lastName, p.firstName, p.middleName].join(' ')} desc={`${app.ref} · ${fmtDateTime(app.createdAt)}`} back={{ href: '/admin/ekspertlar', label: 'Barça arizalar' }}>
        <ExpertStatus status={app.status} />
      </PageHead>

      <div className="ex-layout">
        <div className="ex-main">
          <Section n={1} title="Şaxsiy ma’lumotlar">
            <div className="ex-person">
              {photo
                ? <img className="ex-person__photo" src={`/api/admin/experts/${app.id}/files/${photo.id}?inline`} alt="" />
                : <span className="ex-person__photo ex-person__photo--empty"><Icon name="user" /></span>}
              <Rows items={[
                ['Familiyasi', p.lastName], ['Ismi', p.firstName], ['Otasining ismi', p.middleName],
                ['Tuğilgan sanasi', fmtDate(p.birthDate)], ['Jinsi', GENDER[p.gender]?.label], ['Fuqaroligi', country(p.citizenship)],
                ['Yaşaş mamlakati', country(p.country)], ['Viloyat / şahar', p.region],
                ['Telefon', p.phone],
                ['E-mail', <>{p.email} {d.verification?.email
                  ? <span className="ex-verified"><Icon name="check" />tasdiqlangan</span>
                  : <span className="ex-verified ex-verified--no">tasdiqlanmagan</span>}</>],
                ['Pasport / JŞŞIR', app.passport],
              ]} />
            </div>
            <h3 className="ex-h3">Ilmiy identifikatorlar</h3>
            <Rows items={[
              ['ORCID', p.orcid ? <Ext href={`https://orcid.org/${p.orcid}`}>{p.orcid}</Ext> : null],
              ['Scopus Author ID', p.scopus ? <Ext href={`https://www.scopus.com/authid/detail.uri?authorId=${p.scopus}`}>{p.scopus}</Ext> : null],
              ['Web of Science', p.wos ? <Ext href={p.wos} /> : null],
              ['Google Scholar', p.scholar ? <Ext href={p.scholar} /> : null],
            ]} />
            <h3 className="ex-h3">Profil fotosurati</h3>
            <Files app={app} slot="photo" />
          </Section>

          <Section n={2} title="Iş joyi va professional tajriba">
            <Rows items={[
              ['Taşkilot', cur.org],
              ['Taşkilot turi', cur.orgType === 'other' ? cur.orgTypeOther : ORG_TYPE[cur.orgType]?.label],
              ['Mamlakat', country(cur.country)],
              ['Lavozim', cur.position === 'other' ? cur.positionOther : POSITION[cur.position]?.label],
              ['Hozir şu yerda işlaydimi', cur.employed === 'yes' ? 'Ha' : 'Yöq'],
            ]} />
            {d.work.previous.length > 0 && (
              <>
                <h3 className="ex-h3">Oldingi iş tajribasi</h3>
                <div className="a-tablewrap">
                  <table className="a-table">
                    <thead><tr><th>Taşkilot</th><th>Lavozim</th><th>Davr</th><th>Mamlakat</th></tr></thead>
                    <tbody>
                      {d.work.previous.map((j, i) => (
                        <tr key={i}><td>{j.org}</td><td>{j.position}</td><td className="a-table__nowrap">{fmtDate(j.from)} — {fmtDate(j.to)}</td><td>{country(j.country)}</td></tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}
            <h3 className="ex-h3">Tajriba (yil)</h3>
            <Rows items={[
              ...EXPERIENCE.map((e) => [e.label, d.work.years[e.value]]),
              ['Tizim hisoblagan (iş davrlari böyiça)', d.work.computedYears],
            ]} />
          </Section>

          <Section n={3} title="Ta’lim va ilmiy daraja">
            <h3 className="ex-h3 ex-h3--first">Oliy ma’lumot</h3>
            {d.education.higher.map((h, i) => (
              <div key={i} className="ex-item">
                <Rows items={[
                  ['Muassasa', h.institution], ['Davlat', country(h.country)], ['Bosqiç', EDU_LEVEL[h.level]?.label],
                  ['Mutaxassislik', h.specialty], ['Ta’lim yönališi', h.direction], ['Yillar', `${dash(h.start)} — ${dash(h.end)}`],
                ]} />
                <Files app={app} slot={`diploma:${i}`} />
              </div>
            ))}
            <h3 className="ex-h3">Ilmiy daraja</h3>
            <Rows items={[
              ['Ilmiy daraja', DEGREE[deg.degree]?.label],
              ...(deg.degree !== 'none' ? [
                ['Berilgan mamlakat', country(deg.country)], ['Ixtisoslik', `${deg.code} ${deg.name}`],
                ['Dissertatsiya mavzusi', deg.topic], ['Yili', deg.year],
              ] : []),
            ]} />
            {deg.degree !== 'none' && <Files app={app} slot="degree" />}
            <h3 className="ex-h3">Ilmiy unvon</h3>
            <Rows items={[
              ['Ilmiy unvon', TITLE[tit.title]?.label],
              ...(tit.title !== 'none' ? [['Bergan taşkilot', tit.org], ['Yili', tit.year]] : []),
            ]} />
            {tit.title !== 'none' && <Files app={app} slot="title" />}
          </Section>

          <Section n={4} title="Ilmiy ixtisoslik va tadqiqot yönalişlari">
            <div className="ex-chips">
              {sp.fields.map((f) => <span key={f}>{SCIENCE_FIELD[f]?.label}</span>)}
              {sp.fieldOther && <span>{sp.fieldOther}</span>}
            </div>
            <Rows items={[
              ['Fan sohasi', SCIENCE_FIELD[sp.area]?.label],
              ['Asosiy ixtisoslik', `${sp.code} ${sp.name}`],
              ['Qöşimça ixtisosliklar', sp.extra.length ? sp.extra.map((x) => `${x.code} ${x.name}`).join('; ') : null],
              ['Baholay oladi', EVAL_LEVEL[sp.evalLevel]?.label],
              ['Ilmiy qiziqişlari', sp.interests],
            ]} />
            <h3 className="ex-h3">Aniq tadqiqot yönalişlari (kalit sözlar)</h3>
            <div className="ex-chips ex-chips--kw">{sp.keywords.map((k) => <span key={k}>{k}</span>)}</div>
          </Section>

          <Section n={5} title="Ilmiy natijalar va yutuqlar">
            <div className="ex-nums">
              {PUBLICATIONS.map((x) => <div key={x.value}><b>{dash(res.publications[x.value])}</b><span>{x.label}</span></div>)}
            </div>
            <h3 className="ex-h3">H-index va iqtiboslar</h3>
            <div className="ex-nums">
              {METRICS.map((x) => <div key={x.value}><b>{dash(res.metrics[x.value])}</b><span>{x.label}</span></div>)}
            </div>
            <h3 className="ex-h3">Loyihalar va grantlar</h3>
            <div className="ex-nums">
              {PROJECTS.map((x) => <div key={x.value}><b>{dash(res.projects[x.value])}</b><span>{x.label}</span></div>)}
              <div><b>{dash(res.leadYears)}</b><span>Loyiha rahbari sifatidagi tajriba (yil)</span></div>
            </div>
          </Section>

          <Section n={6} title="Til biliş darajasi">
            <Rows items={d.languages.map((l) => [l.lang === 'other' ? l.other : LANGUAGE[l.lang]?.label, LANG_LEVEL[l.level]?.label])} />
          </Section>

          <Section n={7} title="Kompetensiya va malaka">
            <Rows items={COMPETENCES.map((c) => [c.label, COMPETENCE_LEVEL[cp.ratings[c.value]]?.label])} />
            <h3 className="ex-h3">Sertifikatlar va malaka</h3>
            <div className="ex-chips">
              {cp.certs.length ? cp.certs.map((c) => <span key={c}>{c === 'other' ? cp.certOther : CERT[c]?.label}</span>) : <span className="ex-muted">Belgilanmagan</span>}
            </div>
            <Rows items={[
              ['Baholaş formati', EVAL_FORMAT[cp.format]?.label],
              ['Qulay oylar', cp.months.map((m) => MONTHS[m - 1]).join(', ')],
            ]} />
          </Section>

          <Section n={8} title="Qisqa ma’lumot va hujjatlar">
            <p className="ex-quote">{d.summary.motivation}</p>
            <h3 className="ex-h3">CV yoki obyektivka</h3>
            <Files app={app} slot="cv" />
          </Section>
        </div>

        <aside className="ex-side">
          <Review app={app} onSaved={setApp} />

          <section className="a-card">
            <header className="a-card__head"><h2>Barça hujjatlar</h2></header>
            <div className="a-card__body"><Files app={app} /></div>
          </section>

          {app.related.length > 0 && (
            <section className="a-card">
              <header className="a-card__head"><h2>Şu telefon yoki e-mail bilan</h2></header>
              <ul className="ex-related">
                {app.related.map((r) => (
                  <li key={r.id}><a href={`/admin/ekspertlar/${r.id}`}>{r.ref}</a><span>{STATUS[r.status]?.label}</span><small>{fmtDate(r.created_at)}</small></li>
                ))}
              </ul>
            </section>
          )}

          <section className="a-card">
            <header className="a-card__head"><h2>Tarix</h2></header>
            <ol className="ex-log">
              {app.events.map((e, i) => (
                <li key={i}>
                  <b>{EVENT[e.kind] ?? e.kind}{e.status ? `: ${STATUS[e.status]?.label}` : ''}</b>
                  {e.note && <p>{e.note}</p>}
                  <small>{e.actor} · {fmtDateTime(e.created_at)}</small>
                </li>
              ))}
            </ol>
          </section>
        </aside>
      </div>
    </div>
  );
}
