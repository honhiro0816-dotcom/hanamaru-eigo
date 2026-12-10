const S=s=>s.trim().split(/\s+/);
const F={1:S('admittedly advocacy allegedly ambiguity analogy assertive audit backfire bottleneck boycott coalition concession consecutive conviction counterproductive crackdown credential custody default demographic designate differentiate disclosure dividend divisive downplay downturn dysfunctional elevate entity equity fallout firsthand franchise governance hostility immunity know-how judicial'),
2:S('abide advent amenity anonymity appraisal aptitude avid backbone backlog bailout ballot baseline beneficiary blueprint bluntly bombard buffer captivate censor collateral commemorate confiscate contempt cornerstone critique crumble culprit defer derail deterrent discredit dismay erosion evict excerpt exemption fabricate facet feasibility groundwork hoard imperative'),
3:S('accentuate authoritative composure contention covert demise forensic foresight frivolous impasse incumbent'),
5:S('accrue akin amass appease bedrock brunt calibrate conglomerate consequential discernible discretionary earmark equilibrium groundless hardline heyday indict interplay irrespective')};
const NONT=S(`accrue adjourn ailing amass amenity appraisal atrocity attest backlog bilateral buffer blueprint cede coalition collusion composure concerted confiscate consequential cornerstone counteract creditor cumulative customary debatable deflect designate deterrent dilute discontent discredit dissuade diversify downturn dysfunctional earmark eligibility embattled engender evict excerpt exemption exponential far-reaching feasibility fiasco forensic fraudulent fundamentally gaffe glut groundless hegemony heyday impoverished inconclusive incompatible infringement injunction intrusive invariably homogeneous cessation calibrate buttress bestow barrage avid aversion apparatus allure abdicate`);
const FLD={
 amnesty:{ja:'恩赦、特赦',exja:'政府は、海外での所得を申告した人々に租税特赦を与えた。'},
 brunt:{nt:'ほとんどの場合 bear / take the brunt of ~ (〜の矢面に立つ、被害をまともに受ける) の形で使います。'},
 forefront:{nt:'at the forefront of ~ の形で使うのがほとんどです。'},
 'irrespective of':{nt:'regardless of とほぼ同じ意味で、より硬い言い方です。'},
};
module.exports=r=>{const k=r.w.split(' ')[0];
 for(const f in F) if(F[f].includes(k)) r.f=+f;
 if(FLD[r.w]) Object.assign(r,FLD[r.w]);
 if(NONT.includes(k)) delete r.nt;
 const o={};for(const key of ['w','pos','ipa','ja','ex','exja','lv','f','tp','nt']) if(r[key]!==undefined) o[key]=r[key];
 return o;};
