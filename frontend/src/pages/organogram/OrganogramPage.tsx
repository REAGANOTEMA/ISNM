import { Container } from '@/components/common/Container';
import { PageHero } from '@/components/pages/PageHero';
import { media, phpUrl } from '@/utils/media';
import { Building2, GraduationCap, Users, Stethoscope, Crown, ChevronDown } from 'lucide-react';

type OrgNode = { title: string; sub: string; href: string; tone?: 'gold' | 'navy' | 'green' | 'slate' };

const top: OrgNode[] = [
  { title: 'Director General', sub: 'Overall Institution Leadership', href: 'staff-login.php?position=Director%20General', tone: 'gold' },
  { title: 'Chief Executive Officer', sub: 'Executive Leadership', href: 'staff-login.php?position=Chief%20Executive%20Officer', tone: 'navy' },
];

const directors: OrgNode[] = [
  { title: 'Director Academics', sub: 'Academic Affairs Director', href: 'staff-login.php?position=Director%20Academics' },
  { title: 'Director Finance', sub: 'Financial Affairs Director', href: 'staff-login.php?position=Director%20Finance' },
  { title: 'Director ICT', sub: 'ICT Department Oversight', href: 'staff-login.php?position=Director%20ICT' },
];

const schoolLeadership: OrgNode[] = [
  { title: 'School Principal', sub: 'Chief Academic Officer', href: 'staff-login.php?position=School%20Principal', tone: 'gold' },
  { title: 'Deputy Principal', sub: 'Assistant Academic Officer', href: 'staff-login.php?position=Deputy%20Principal' },
  { title: 'School Bursar', sub: 'Chief Financial Officer', href: 'staff-login.php?position=School%20Bursar' },
  { title: 'Director Admissions & Requirements', sub: 'Admissions & Clearance', href: 'staff-login.php?position=Director%20Admissions%20%26%20Requirements' },
];

const administration: OrgNode[] = [
  { title: 'Academic Registrar', sub: 'Student Records', href: 'staff-login.php?position=Academic%20Registrar' },
  { title: 'HR Manager', sub: 'Human Resources', href: 'staff-login.php?position=HR%20Manager' },
  { title: 'School Secretary', sub: 'Administrative Support', href: 'staff-login.php?position=School%20Secretary' },
  { title: 'School Librarian', sub: 'Library Management', href: 'staff-login.php?position=School%20Librarian' },
  { title: 'Events Coordinator', sub: 'Event Planning & Management', href: 'staff-login.php?position=Events%20Coordinator' },
  { title: 'Alumni Relations Officer', sub: 'Alumni Engagement & Records', href: 'staff-login.php?position=Alumni%20Relations%20Officer' },
];

const academic: OrgNode[] = [
  { title: 'Head of Nursing', sub: 'Nursing Department', href: 'staff-login.php?position=Head%20of%20Nursing', tone: 'green' },
  { title: 'Head of Midwifery', sub: 'Midwifery Department', href: 'staff-login.php?position=Head%20of%20Midwifery', tone: 'green' },
  { title: 'Senior Lecturers', sub: 'Advanced Teaching', href: 'staff-login.php?position=Senior%20Lecturers' },
  { title: 'Lecturers', sub: 'Classroom Teaching', href: 'staff-login.php?position=Lecturers' },
];

const support: OrgNode[] = [
  { title: 'Matrons', sub: 'Student Welfare', href: 'staff-login.php?position=Matrons' },
  { title: 'Wardens', sub: 'Student Care & Support', href: 'staff-login.php?position=Wardens' },
  { title: 'Sickbay', sub: 'Student Health Support', href: 'staff-login.php?position=Sickbay' },
  { title: 'Drivers', sub: 'Transport Services', href: 'staff-login.php?position=Drivers' },
  { title: 'Security', sub: 'Campus Security', href: 'staff-login.php?position=Security' },
  { title: 'Store Keeper', sub: 'Inventory Management', href: 'staff-login.php?position=Store%20Keeper' },
  { title: 'Skills Lab Manager', sub: 'Skills Laboratory', href: 'staff-login.php?position=Skills%20Lab%20Manager' },
  { title: 'Computer Lab Manager', sub: 'ICT Lab Operations', href: 'staff-login.php?position=Computer%20Lab%20Manager' },
];

const students: OrgNode[] = [
  { title: 'Students', sub: 'All Student Access', href: 'student-login.php?student_role=Students', tone: 'gold' },
  { title: 'Guild President', sub: 'Student Leadership', href: 'student-login.php?student_role=Guild%20President' },
  { title: 'Class Representatives', sub: 'Class Leadership', href: 'student-login.php?student_role=Class%20Representatives' },
];

function NodeCard({ node }: { node: OrgNode }) {
  return (
    <a className={`org-node org-node--${node.tone || 'navy'}`} href={phpUrl(node.href)}>
      <span className="org-node__title">{node.title}</span>
      <span className="org-node__sub">{node.sub}</span>
      <span className="org-node__cta">Open portal</span>
    </a>
  );
}

function OrgGroup({ title, icon, nodes }: { title: string; icon: React.ReactNode; nodes: OrgNode[] }) {
  return (
    <div className="org-group">
      <div className="org-group__head">
        <span className="org-group__icon">{icon}</span>
        <h3>{title}</h3>
        <span className="org-group__count">{nodes.length}</span>
      </div>
      <div className="org-group__grid">
        {nodes.map((n) => <NodeCard key={n.title} node={n} />)}
      </div>
    </div>
  );
}

export default function OrganogramPage() {
  return (
    <>
      <PageHero
        eyebrow="Leadership & Structure"
        title="ISNM Organogram"
        subtitle="The institutional governance and reporting structure of Iganga School of Nursing & Midwifery, from executive leadership to student representatives."
        image={media('images/guets-official.jpg')}
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Organogram' }]}
      /> and Midwifery. Tap any role to access its portal."
        image={media('images/guets-official.jpg')}
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Organogram' }]}
      />
      <section className="section section--white org-page">
        <Container>
          <div className="org-hero-card">
            <div className="org-hero-card__brand">
              <img src={media('images/school-logo-clean.png')} alt="ISNM" className="org-hero-card__logo"  onError={(e)=>{(e.currentTarget as HTMLImageElement).style.display="none";}} />
              <div>
                <p className="eyebrow">Iganga School of Nursing & Midwifery</p>
                <h2>Governance, Academic & Support Structure</h2>
                <p>Clear reporting lines for leadership, academics, student welfare, and institutional services.</p>
              </div>
            </div>
            <div className="org-hero-card__meta">
              <div><strong>{top.length + directors.length + schoolLeadership.length + administration.length + academic.length + support.length + students.length}</strong><span>Roles</span></div>
              <div><strong>7</strong><span>Units</span></div>
              <div><strong>Live</strong><span>Portals</span></div>
            </div>
          </div>

          <div className="org-chart">
            <div className="org-level org-level--top">
              {top.map((n) => <NodeCard key={n.title} node={n} />)}
            </div>
            <div className="org-connector" aria-hidden="true"><ChevronDown /></div>
            <div className="org-level org-level--directors">
              {directors.map((n) => <NodeCard key={n.title} node={n} />)}
            </div>
            <div className="org-connector" aria-hidden="true"><ChevronDown /></div>
            <div className="org-level org-level--leadership">
              {schoolLeadership.map((n) => <NodeCard key={n.title} node={n} />)}
            </div>
          </div>

          <div className="org-groups">
            <OrgGroup title="Administration & Registry" icon={<Building2 size={18} />} nodes={administration} />
            <OrgGroup title="Academic Departments" icon={<GraduationCap size={18} />} nodes={academic} />
            <OrgGroup title="Student Welfare & Support Services" icon={<Stethoscope size={18} />} nodes={support} />
            <OrgGroup title="Student Leadership" icon={<Users size={18} />} nodes={students} />
          </div>

          <div className="org-note">
            <Crown size={18} />
            <p>For official access, use the role portal links above. Staff and student dashboards remain available through the main login page.</p>
          </div>
          <div className="org-visual-strip" aria-label="Institutional moments">
            {[ 'images/guets-official.jpg','images/staffs-meeting4.jpg','images/students/cover.jpg','images/general-overview.jpeg' ].map((src) => (
              <figure className="org-visual-strip__item" key={src}>
                <img src={media(src)} alt="ISNM institutional activity" loading="lazy" />
              </figure>
            ))}
          </div>
        </Container>
      </section>
    </>
  );
}
