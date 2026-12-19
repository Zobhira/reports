import { writeFileSync, existsSync } from 'node:fs';
import he from 'he';
import { companies } from './read.js';
import { isListableJob } from '../../packages/ats/src/discovery/listable.js';
import { isIndiaRelevant } from '../../packages/ats/src/discovery/indiaRelevance.js';
import { isRemote } from '../../packages/ats/src/discovery/remoteRelevance.js';
import { classifyExperienceLevel } from '../../packages/ats/src/discovery/experienceLevel.js';
import { extractSkills } from '../../packages/ats/src/discovery/skillExtraction.js';

const has = (v: any) => !(v === null || v === undefined || v === '' || (Array.isArray(v) && !v.length));
const clean = (s: any, n = 70) => String(s).replace(/<[^>]+>/g, ' ').replace(/[\w.+-]+@[\w.-]+/g, '[email]').replace(/\+?\d[\d ()-]{8,}\d/g, '[number]').replace(/\s+/g, ' ').trim().slice(0, n);
const plain = (h: string | null) => (h ? he.decode(h.replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim() : '');
const url = (v: any) => typeof v === 'string' && /^https?:\/\/[^\s/]+\.[^\s]+/.test(v);
const meta = (r: any, re: RegExp) => (r.metadata ?? []).some((m: any) => re.test(m?.name ?? '') && has(m?.value));
const L = (r: any) => r.list ?? {};
const D = (r: any) => r.detail ?? {};

// Where the raw payload we already receive holds each field, per provider.
const RAW: Record<string, Record<string, (r: any) => boolean>> = {
  greenhouse: { company: r => has(r.company_name), location: r => has(r.location?.name), allLocations: r => has(r.offices), description: r => has(r.content), department: r => has(r.departments?.[0]?.name), postingDate: r => has(r.first_published), deadline: r => has(r.application_deadline), requisitionId: r => has(r.requisition_id), updatedDate: r => has(r.updated_at), employmentType: r => has(r.employment) || meta(r, /employment|job type|worker type|time type/i), seniority: r => meta(r, /level|seniority|grade/i), workMode: r => meta(r, /remote|workplace|work (type|mode|model|arrangement)|hybrid/i), applyUrl: r => has(r.absolute_url) },
  ashby: { location: r => has(r.location), allLocations: r => has(r.location), description: r => has(r.descriptionHtml), applyUrl: r => has(r.applyUrl ?? r.jobUrl), workMode: r => has(r.workplaceType) || r.isRemote === true, employmentType: r => has(r.employmentType), salaryMin: r => (r.compensation?.summaryComponents ?? []).some((c: any) => c.compensationType === 'Salary' && has(c.minValue)), salaryMax: r => (r.compensation?.summaryComponents ?? []).some((c: any) => c.compensationType === 'Salary' && has(c.maxValue)), salaryCurrency: r => (r.compensation?.summaryComponents ?? []).some((c: any) => has(c.currencyCode)), payPeriod: r => (r.compensation?.summaryComponents ?? []).some((c: any) => has(c.interval)), compensationDetail: r => (r.compensation?.summaryComponents ?? []).some((c: any) => c.compensationType !== 'Salary'), department: r => has(r.department ?? r.team), postingDate: r => has(r.publishedAt), countryStateCity: r => has(r.address?.postalAddress) },
  lever: { location: r => has(r.categories?.location), allLocations: r => has(r.categories?.allLocations), description: r => has(r.description ?? r.descriptionBody ?? r.descriptionPlain), applyUrl: r => has(r.applyUrl ?? r.hostedUrl), workMode: r => ['remote', 'hybrid', 'onsite', 'on-site'].includes(r.workplaceType), employmentType: r => has(r.categories?.commitment), department: r => has(r.categories?.department ?? r.categories?.team), postingDate: r => has(r.createdAt), salaryMin: r => has(r.salaryRange?.min), salaryMax: r => has(r.salaryRange?.max), salaryCurrency: r => (r.salaryRange?.minimum > 0 || r.salaryRange?.maximum > 0) && has(r.salaryRange?.currency), payPeriod: r => has(r.salaryRange?.interval), countryStateCity: r => has(r.country), compensationDetail: r => has(r.salaryDescription) },
  smartrecruiters: { company: r => has(L(r).company?.name), location: r => has(L(r).location?.city ?? L(r).location?.country), allLocations: r => has(L(r).location), description: r => has(D(r).jobAd?.sections?.jobDescription?.text ?? D(r).jobAd?.sections?.qualifications?.text), applyUrl: r => has(D(r).applyUrl ?? D(r).postingUrl), workMode: r => L(r).location?.remote === true || L(r).location?.hybrid === true, employmentType: r => has(L(r).typeOfEmployment?.label), department: r => has(L(r).department?.label ?? L(r).function?.label), postingDate: r => has(L(r).releasedDate), deadline: r => has(L(r).unpublishOn), requisitionId: r => has(L(r).refNumber), seniority: r => has(L(r).experienceLevel?.label) && L(r).experienceLevel?.id !== 'not_applicable', experienceLevel: r => has(L(r).experienceLevel?.id), countryStateCity: r => has(L(r).location?.country), salaryMin: r => has(D(r).compensation?.min), salaryMax: r => has(D(r).compensation?.max), salaryCurrency: r => has(D(r).compensation?.currency), payPeriod: r => has(D(r).compensation?.period), status: r => has(D(r).active) },
  keka: { location: r => has(r.jobLocations), allLocations: r => has(r.jobLocations), description: r => has(r.description), department: r => has(r.departmentName), postingDate: r => has(r.publishedOn), minExp: r => /\d|fresher/i.test(String(r.experience ?? '')), maxExp: r => /\d+\D+\d+/.test(String(r.experience ?? '')), salaryMin: r => r.salaryRange?.minimum > 0, salaryMax: r => r.salaryRange?.maximum > 0, salaryCurrency: r => (r.salaryRange?.minimum > 0 || r.salaryRange?.maximum > 0) && has(r.salaryRange?.currency), payPeriod: r => r.salaryRange?.minimum > 0 && has(r.salaryRange?.salaryPeriod), requisitionId: r => has(r.jobNumber), employmentType: r => has(r.jobType), sourceSkills: r => has(r.skillNames), countryStateCity: r => has(r.jobLocations?.[0]?.countryName ?? r.jobLocations?.[0]?.city) },
  oracle: { location: r => has(D(r).PrimaryLocation ?? r.requisition?.PrimaryLocation), allLocations: r => has(r.requisition?.PrimaryLocation), description: r => has(D(r).ExternalDescriptionStr ?? D(r).ExternalQualificationsStr ?? r.requisition?.ShortDescriptionStr), workMode: r => has(r.requisition?.WorkplaceType), employmentType: r => has(D(r).JobSchedule), department: r => has(D(r).Category), postingDate: r => has(D(r).ExternalPostedStartDate ?? r.requisition?.PostedDate), deadline: r => has(D(r).ExternalPostedEndDate), requisitionId: r => has(D(r).RequisitionId), education: r => has(D(r).StudyLevel), countryStateCity: r => has(r.requisition?.PrimaryLocationCountry) },
  recruitee: { company: r => has(r.company_name), location: r => has(r.city ?? r.country), allLocations: r => has(r.locations), description: r => has(r.description), applyUrl: r => has(r.careers_apply_url ?? r.careers_url), workMode: r => r.remote === true || r.hybrid === true || r.on_site === true, employmentType: r => has(r.employment_type_code), department: r => has(r.department), postingDate: r => has(r.published_at), updatedDate: r => has(r.updated_at), seniority: r => has(r.experience_code), experienceLevel: r => has(r.experience_code), education: r => has(r.education_code), salaryMin: r => r.salary?.min > 0, salaryMax: r => r.salary?.max > 0, salaryCurrency: r => has(r.salary?.currency), payPeriod: r => has(r.salary?.period), sourceSkills: r => has(r.tags), countryStateCity: r => has(r.country_code), status: r => has(r.status) },
  personio: { location: r => has(r.office), allLocations: r => has(r.office), description: r => has(r.jobDescriptions?.jobDescription ?? r.jobDescriptionCombined), applyUrl: r => has(r.applyUrl), employmentType: r => has(r.employmentType), department: r => has(r.department), postingDate: r => has(r.createdAt), minExp: r => has(r.yearsOfExperience), maxExp: r => /\d+\D+\d+/.test(String(r.yearsOfExperience ?? '')), seniority: r => has(r.seniority), experienceLevel: r => has(r.seniority), sourceSkills: r => has(r.keywords), salaryMin: r => has(r.salaryInformation?.min), salaryMax: r => has(r.salaryInformation?.max), salaryCurrency: r => has(r.salaryInformation?.currencyCode), payPeriod: r => has(r.salaryInformation?.type) },
  breezyhr: { company: r => has(r.company?.name), location: r => has(r.location?.name), allLocations: r => has(r.locations), applyUrl: r => has(r.url), workMode: r => has(r.location?.remote_details?.value) || r.location?.is_remote === true, employmentType: r => has(r.type?.name), department: r => has(r.department), postingDate: r => has(r.published_date), countryStateCity: r => has(r.location?.country) },
  teamtailor: { company: r => has(r._jobposting?.hiringOrganization?.name), location: r => has(r._jobposting?.jobLocation), allLocations: r => has(r._jobposting?.jobLocation), description: r => has(r.content_html), applyUrl: r => has(r.url), employmentType: r => has(r._jobposting?.employmentType), postingDate: r => has(r.date_published), countryStateCity: r => has(r._jobposting?.jobLocation?.[0]?.address?.addressCountry), requisitionId: r => has(r._jobposting?.identifier?.value) },
  rippling: { company: r => has(D(r).companyName), location: r => has(L(r).workLocation?.label), allLocations: r => has(D(r).workLocations), description: r => has(D(r).description), applyUrl: r => has(D(r).url ?? L(r).url), employmentType: r => has(D(r).employmentType), department: r => has(D(r).department?.name), postingDate: r => has(D(r).createdOn) },
  manatal: { location: r => has(r.location?.city || r.location?.country), allLocations: r => has(r.location?.country), description: r => has(r.translations?.[0]?.description), salaryMin: r => !r.is_hide_salary && r.minimum_salary > 0, salaryMax: r => !r.is_hide_salary && r.maximum_salary > 0, salaryCurrency: r => !r.is_hide_salary && (r.minimum_salary > 0 || r.maximum_salary > 0) && has(r.currency), payPeriod: r => !r.is_hide_salary && (r.minimum_salary > 0 || r.maximum_salary > 0) && has(r.payment_frequency), countryStateCity: r => has(r.location?.country), status: r => has(r.status) },
};
const COUNTRY: Record<string, (r: any) => string | undefined> = {
  ashby: r => r.address?.postalAddress?.addressCountry, lever: r => r.country, smartrecruiters: r => L(r).location?.country,
  oracle: r => r.requisition?.PrimaryLocationCountry, recruitee: r => r.country_code, keka: r => r.jobLocations?.[0]?.countryName,
  teamtailor: r => r._jobposting?.jobLocation?.[0]?.address?.addressCountry, breezyhr: r => r.location?.country?.id, manatal: r => r.location?.country,
};
const MENTION: Record<string, RegExp> = {
  minExp: /\b\d{1,2}\s*(\+|-|–|to)?\s*\d{0,2}\s*\+?\s*(years?|yrs?)\b[^.]{0,60}experience|experience[^.]{0,40}\b\d{1,2}\s*\+?\s*(years?|yrs?)/i,
  salaryMin: /(₹|\$|€|£|\bINR|\bUSD|\bEUR|\bGBP)\s?\d[\d,.]{2,}|\b\d+(\.\d+)?\s?(LPA|lakhs? per)/i,
  education: /\b(bachelor'?s?|master'?s degree|b\.?\s?tech|b\.e\.|mba|ph\.?d|diploma|degree in|undergraduate|graduate degree)\b/i,
  deadline: /\b(apply (by|before)|application deadline|last date to apply|closing date)\b/i,
  visa: /\b(visa|sponsorship|work authori[sz]ation|authori[sz]ed to work|work permit|right to work)\b/i,
  language: /\b(fluen(t|cy)|proficien(t|cy)|native)\b[^.]{0,30}\b(english|hindi|german|french|spanish|japanese|mandarin|dutch|arabic|korean)\b|\b(english|german|french|japanese)\b[^.]{0,20}\b(required|mandatory|fluen|proficien)/i,
  certifications: /\b(certification|certified|certificate)\b/i,
  benefits: /\b(health (insurance|cover)|medical (insurance|cover)|paid (time off|leave)|parental leave|benefits|perks|provident fund|401\(k\))\b/i,
  compensationDetail: /\b(bonus(es)?|equity|stock options?|esops?|rsus?|allowances?|incentives?)\b/i,
  workMode: /\b(remote|hybrid|on-?site|work from (home|office))\b/i,
};
const PRIORITY: [string, string, string][] = [
  ['P0','provider','set by the connector'],['P0','sourceJobId','direct'],['P0','company','registry (not on the job object)'],['P0','title','direct'],['P0','applyUrl','direct or built from a known URL pattern'],['P0','description','direct (sections combined)'],['P0','location','direct'],['P0','indiaDecision','rule'],['P0','firstSeen','not stored'],['P0','lastSeen','not stored'],['P0','status','not stored'],
  ['P1','allLocations','direct'],['P1','workMode','direct'],['P1','employmentType','direct, rule-normalised'],['P1','minExp','direct'],['P1','maxExp','direct'],['P1','experienceLevel','inferred by rules'],['P1','requiredSkills','inferred (dictionary)'],['P1','preferredSkills','inferred (dictionary)'],['P1','salaryMin','direct'],['P1','salaryMax','direct'],['P1','salaryCurrency','direct'],['P1','payPeriod','direct'],['P1','education','direct'],['P1','department','direct'],['P1','postingDate','direct'],['P1','deadline','not extracted'],
  ['P2','requisitionId','not extracted'],['P2','updatedDate','not extracted'],['P2','countryStateCity','not extracted'],['P2','visa','not extracted'],['P2','language','not extracted'],['P2','certifications','inferred (dictionary)'],['P2','benefits','not extracted'],['P2','compensationDetail','not extracted (salary summary text only)'],['P2','seniority','direct'],['P2','sourceSkills','direct'],['P2','rawPayload','kept in memory, not stored'],
];

type Cell = { n: number; valid: number; raw: number; lost: number; mention: number; pop: any[]; miss: any[] };
const cells: Record<string, Cell> = {};
const prov: Record<string, any> = {};
const issues: Record<string, Record<string, number>> = {};
const issueEx: Record<string, any[]> = {};
const dist: Record<string, Record<string, number>> = {};
const bump = (o: Record<string, Record<string, number>>, a: string, b: string) => { (o[a] ??= {})[b] = (o[a][b] ?? 0) + 1; };
const ids = new Map<string, Set<string>>();
const review: string[] = ['reason,provider,company,source_job_id,title,location,source_country'];
const q = (v: any) => `"${clean(v ?? '', 120).replace(/"/g, "'")}"`;

for await (const c of companies()) {
  if (c.provider === 'workday') continue;
  const p = (prov[c.provider] ??= { companies: 0, fetched: 0, failed: 0, truncated: 0, listed: 0, inspected: 0, eligible: 0, p0all: 0, p0eligible: 0 });
  p.companies++;
  if (!c.ok) { p.failed++; continue; }
  p.fetched++;
  if (c.coverage?.truncated) p.truncated++;
  p.listed += c.coverage?.read ?? c.jobs.length;
  const seen = new Set<string>();
  ids.set(String(c.id), seen);
  for (const j of c.jobs) {
    const name = c.provider, r = j.raw ?? {}, text = plain(j.description);
    const elig = isListableJob(j);
    p.inspected++; if (elig) p.eligible++;
    const issue = (k: string, v?: any) => { bump(issues, name, k); if ((issueEx[k] ??= []).length < 8) issueEx[k].push({ provider: name, company: c.name, id: j.externalId, value: clean(v ?? '', 100) }); };
    if (seen.has(j.externalId)) issue('duplicate source id within a company', j.externalId);
    seen.add(j.externalId);
    const level = classifyExperienceLevel(j);
    const skills = extractSkills(j.description);
    const req = skills.filter((s) => s.requirement === 'required' && s.category !== 'certification');
    const opt = skills.filter((s) => s.requirement === 'optional' && s.category !== 'certification');
    const certs = skills.filter((s) => s.category === 'certification');
    const value: Record<string, any> = {
      provider: name, sourceJobId: j.externalId, company: c.name, title: j.title?.trim(),
      applyUrl: url(j.applyUrl) ? j.applyUrl : null, description: text.length >= 200 ? text : null,
      location: j.location && /[\p{L}]/u.test(j.location) ? j.location : null,
      indiaDecision: elig ? 'eligible' : 'not eligible', firstSeen: null, lastSeen: null, status: null,
      allLocations: j.locations?.join(' | '), workMode: j.workplaceType, employmentType: j.employmentType && j.employmentType !== 'other' ? j.employmentType : null,
      minExp: j.minExperienceYears, maxExp: j.maxExperienceYears, experienceLevel: level === 'unclear' ? null : level,
      requiredSkills: req.map((s) => s.term).join(', '), preferredSkills: opt.map((s) => s.term).join(', '),
      salaryMin: j.salary?.min, salaryMax: j.salary?.max, salaryCurrency: j.salary?.currency, payPeriod: j.salary?.period,
      education: j.education, department: j.department, postingDate: j.postedAt, deadline: null,
      requisitionId: null, updatedDate: null, countryStateCity: null, visa: null, language: null,
      certifications: certs.map((s) => s.term).join(', '), benefits: null, compensationDetail: null,
      seniority: j.seniorityLabel, sourceSkills: j.sourceSkills?.join(', '), rawPayload: j.raw ? 'present' : null,
    };
    let p0 = true;
    for (const [, field] of PRIORITY) {
      const v = value[field], ok = has(v);
      const rawHas = RAW[name]?.[field]?.(r) ?? (['sourceJobId', 'title'].includes(field) ? ok : field === 'rawPayload' ? true : false);
      const mention = MENTION[field] ? MENTION[field].test(text) : false;
      for (const scope of elig ? ['all', 'eligible'] : ['all']) {
        const cell = (cells[`${field}|${name}|${scope}`] ??= { n: 0, valid: 0, raw: 0, lost: 0, mention: 0, pop: [], miss: [] });
        cell.n++; if (ok) cell.valid++; if (rawHas) cell.raw++; if (rawHas && !ok) cell.lost++; if (mention && !ok) cell.mention++;
        if (scope === 'eligible') {
          if (ok && cell.pop.length < 2) cell.pop.push({ id: j.externalId, company: c.name, value: clean(v) });
          if (!ok && cell.miss.length < 2) cell.miss.push({ id: j.externalId, company: c.name, title: clean(j.title ?? '', 60), inRawPayload: rawHas });
        }
      }
      if (['sourceJobId', 'title', 'applyUrl', 'description', 'location', 'company'].includes(field) && !ok) p0 = false;
    }
    if (p0) { p.p0all++; if (elig) p.p0eligible++; }

    if (!text) issue('description empty', j.title);
    else if (text.length < 200) issue('description under 200 characters', text);
    if (/&lt;\/?[a-z]|&amp;(nbsp|amp|lt|gt);/i.test(j.description ?? '')) issue('description still double-escaped', (j.description.match(/.{0,30}(&lt;|&amp;[a-z]+;).{0,30}/) ?? [''])[0]);
    if (j.location && /^\W*$|^\d+ locations?$/i.test(j.location.trim())) issue('location is a placeholder', j.location);
    if (j.location && /^remote$/i.test(j.location.trim())) issue('location says only "Remote"', j.location);
    if (j.employmentType === 'other') issue('employment type mapped to "other"', r.categories?.commitment ?? r.employmentType ?? r.employment_type_code ?? D(r).JobSchedule ?? '');
    if (j.salary) { if (j.salary.min && j.salary.max && j.salary.min > j.salary.max) issue('salary minimum above maximum', `${j.salary.min}-${j.salary.max}`); bump(dist, `salaryPeriod:${name}`, String(j.salary.period)); }
    if (j.minExperienceYears > 25 || j.maxExperienceYears < j.minExperienceYears) issue('odd experience range', `${j.minExperienceYears}-${j.maxExperienceYears}`);
    if (name === 'personio' && !text && has(r.jobDescriptionCombined)) issue('description lost: only jobDescriptionCombined present');
    if (name === 'greenhouse') for (const m of r.metadata ?? []) if (has(m?.value)) bump(dist, 'greenhouseMetadata', m.name);
    if (elig) {
      bump(dist, `level:${name}`, level);
      const evidence = j.location && isIndiaRelevant({ location: j.location }) ? 'India named in primary location' : isIndiaRelevant(j) ? 'India named in title' : isRemote(j) ? 'remote, no India named' : 'India in a secondary location';
      bump(dist, `evidence:${name}`, evidence);
      const cc = COUNTRY[name]?.(r);
      if (evidence === 'remote, no India named' && cc && !/^(in|ind|india)$/i.test(String(cc).trim())) { bump(dist, 'remoteForeign', name); review.push(['eligible as remote, source country is not India', name, q(c.name), q(j.externalId), q(j.title), q(j.location), q(cc)].join(',')); }
    }
    const country = COUNTRY[name]?.(r);
    if (country) {
      const inIndia = /^(in|ind|india)$/i.test(String(country).trim());
      bump(dist, `country:${name}`, `${inIndia ? 'India' : 'other'} / ${elig ? 'eligible' : 'not eligible'}`);
      if (inIndia && !elig && j.title && !/general application|talent (pool|community)/i.test(j.title)) { issue('source country is India but job judged not eligible', `${j.location} / ${j.title}`); review.push(['rejected, source country is India', name, q(c.name), q(j.externalId), q(j.title), q(j.location), q(country)].join(',')); }
      if (!inIndia && elig && !isIndiaRelevant(j) && !isRemote(j)) bump(dist, `country:${name}`, 'eligible only via secondary location');
    }
  }
}

// Do the same jobs keep the same ID between two collections?
const stability: Record<string, any> = {};
for (const file of ['scratch/audit/data/run1.jsonl']) {
  if (!existsSync(file)) continue;
  for await (const c of companies(file)) {
    const later = ids.get(String(c.id));
    if (!later || !c.ok || c.provider === 'workday') continue;
    const s = (stability[c.provider] ??= { earlierJobs: 0, stillPresent: 0 });
    for (const j of c.jobs) { s.earlierJobs++; if (later.has(j.externalId)) s.stillPresent++; }
  }
}

writeFileSync('scratch/fields/eligibility-review.csv', review.join('\n') + '\n');
const pct = (a: number, b: number) => (b ? Math.round((1000 * a) / b) / 10 : 0);
const methodOf = Object.fromEntries(PRIORITY.map(([, f, m]) => [f, m]));
const priorityOf = Object.fromEntries(PRIORITY.map(([p, f]) => [f, p]));
const totals: Record<string, Cell> = {};
for (const [k, v] of Object.entries(cells)) {
  const [field, , scope] = k.split('|');
  const t = (totals[`${field}|ALL|${scope}`] ??= { n: 0, valid: 0, raw: 0, lost: 0, mention: 0, pop: [], miss: [] });
  for (const key of ['n', 'valid', 'raw', 'lost', 'mention'] as const) t[key] += v[key];
}
const rows = ['priority,field,provider,scope,jobs_inspected,valid,valid_pct,missing,missing_pct,in_raw_payload,in_raw_pct,in_raw_but_not_extracted,missing_but_keyword_in_description,extracted_by_pipeline,how'];
const order = PRIORITY.map(([, f]) => f);
for (const [k, v] of Object.entries({ ...cells, ...totals }).sort((a, b) => order.indexOf(a[0].split('|')[0]) - order.indexOf(b[0].split('|')[0]) || a[0].localeCompare(b[0]))) {
  const [field, provider, scope] = k.split('|');
  rows.push([priorityOf[field], field, provider, scope, v.n, v.valid, pct(v.valid, v.n), v.n - v.valid, pct(v.n - v.valid, v.n), v.raw, pct(v.raw, v.n), v.lost, v.mention, v.valid ? 'yes' : 'no', `"${methodOf[field]}"`].join(','));
}
writeFileSync('scratch/fields/coverage.csv', rows.join('\n') + '\n');
writeFileSync('scratch/fields/examples.json', JSON.stringify(Object.fromEntries(Object.entries(cells).filter(([k]) => k.endsWith('eligible')).map(([k, v]) => [k.replace('|eligible', ''), { populated: v.pop, missing: v.miss }])), null, 1));
writeFileSync('scratch/fields/summary.json', JSON.stringify({ providers: prov, issues, issueExamples: issueEx, distributions: dist, idStability: stability, totals: Object.fromEntries(Object.entries(totals).map(([k, v]) => [k, { n: v.n, valid: v.valid, raw: v.raw, lost: v.lost, mention: v.mention }])) }, null, 1));

console.log(JSON.stringify(prov));
console.log('field | all% | elig% | raw% | lost | mention%  (eligible scope for last three)');
for (const f of order) { const a = totals[`${f}|ALL|all`], e = totals[`${f}|ALL|eligible`]; console.log(f, pct(a.valid, a.n), pct(e.valid, e.n), pct(e.raw, e.n), e.lost, pct(e.mention, e.n)); }
console.log(JSON.stringify(issues)); console.log(JSON.stringify(stability));
console.log(JSON.stringify(Object.fromEntries(Object.entries(dist).filter(([k]) => /^country|^evidence|^salaryP/.test(k)))));
console.log(JSON.stringify(Object.entries(dist.greenhouseMetadata).sort((a, b) => b[1] - a[1]).slice(0, 25)));
console.log('remoteForeign', JSON.stringify(dist.remoteForeign));
console.log(JSON.stringify(issueEx['source country is India but job judged not eligible']), JSON.stringify(issueEx['description still double-escaped']?.slice(0, 3)));
