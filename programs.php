<?php /* FRONTEND-SPA-REDIRECT: legacy PHP frontend preserved below; public users go to React SPA. */
if (!isset($_GET['legacy'])) {
    $script = str_replace('\\','/', $_SERVER['SCRIPT_NAME'] ?? '/index.php');
    $base = rtrim(str_replace('\\','/', dirname($script)), '/');
    $app = ($base === '' || $base === '.') ? '/app/' : $base . '/app/';
    $target = rtrim($app,'/') . '/programs';
    header('Location: ' . $target, true, 302);
    exit;
}
?>
<?php include('shared/_header.php');?>

  <main>
    <!-- Page Header -->
    <section class="page-header page-header-bg animate-on-scroll" style="background-image: url('images/classroom-photo-certificates-in-nurses-and-diploma.jpeg');">
      <div class="decor-shape decor-shape-1"></div>
      <div class="decor-shape decor-shape-3"></div>
      <div class="container">
        <div class="row align-items-center">
          <div class="col-lg-12 text-center">
            <h1 class="page-title">Academic Programs</h1>
            <div class="section-divider section-divider-center"></div>
            <p class="page-subtitle">Quality Healthcare Education for Tomorrow's Professionals</p>
          </div>
        </div>
      </div>
    </section>

    <nav aria-label="breadcrumb" class="container mt-3">
      <ol class="breadcrumb">
        <li class="breadcrumb-item"><a href="index.php"><i class="fas fa-home"></i> Home</a></li>
        <li class="breadcrumb-item active" aria-current="page">Programs</li>
      </ol>
    </nav>

    <!-- Programs Overview -->
    <section class="programs-overview py-4 animate-on-scroll">
      <div class="container">
        <div class="row">
          <div class="col-lg-12 text-center mb-4">
            <span class="tag tag-primary"><i class="fas fa-graduation-cap"></i> Academic Programs</span>
            <h2 class="section-title">Our Academic Programs</h2>
            <div class="section-divider section-divider-center"></div>
            <p class="section-subtitle">ISNM offers comprehensive nursing and midwifery programs designed to produce competent healthcare professionals</p>
          </div>
        </div>
        
        <div class="row g-4 justify-content-center">
          <!-- Certificate in Nursing -->
          <div class="col-lg-6 animate-on-scroll animate-delay-1">
            <div class="program-card">
              <div class="program-header">
                <div class="program-icon">
                  <i class="fas fa-user-nurse"></i>
                </div>
                <div class="program-title">
                  <h3>Certificate in Nursing</h3>
                  <span class="program-duration">2Â½ Years</span>
                </div>
              </div>
              <div class="program-content">
                <h4>Program Overview</h4>
                <p>Our Certificate in Nursing program provides comprehensive nursing education combining theoretical knowledge with practical clinical experience. Students are trained to provide quality nursing care in various healthcare settings.</p>
                
                <h4>Entry Requirements</h4>
                <ul class="requirements-list">
                  <li>Must have passed "O" Level in English, Mathematics, Biology, Chemistry and Physics at least with a pass or D for candidates of the New Lower Secondary curriculum</li>
                  <li>This MUST be obtained at the same sitting</li>
                  <li>"A" Level is an added advantage</li>
                  <li>Attach copies of both O' and A' Level results/certificates</li>
                </ul>
                
                <h4>Course Content</h4>
                <ul class="course-content">
                  <li>Anatomy and Physiology</li>
                  <li>Pharmacology</li>
                  <li>Medical Surgical Nursing</li>
                  <li>Community Health Nursing</li>
                  <li>Mental Health Nursing</li>
                  <li>Pediatric Nursing</li>
                  <li>Research Methodology</li>
                </ul>
                
                <h4>Clinical Practicum</h4>
                <p>Students gain hands on experience at major hospitals including Iganga, Bugiri, Busolwe, Tororo, Masafu, and Mbale Regional Referral hospitals.</p>
                
                <div class="program-actions">
                  <a href="application.php" class="btn-3d btn-green"><span class="shine"></span>Apply Now</a>
                  <a href="contact.php" class="btn-3d btn-blue btn-3d-sm"><span class="shine"></span>Learn More</a>
                </div>
              </div>
            </div>
          </div>

          <!-- Certificate in Midwifery -->
          <div class="col-lg-6 animate-on-scroll animate-delay-2">
            <div class="program-card">
              <div class="program-header">
                <div class="program-icon">
                  <i class="fas fa-baby"></i>
                </div>
                <div class="program-title">
                  <h3>Certificate in Midwifery</h3>
                  <span class="program-duration">2Â½ Years</span>
                </div>
              </div>
              <div class="program-content">
                <h4>Program Overview</h4>
                <p>Our Certificate in Midwifery program specializes in maternal and child health, preparing students to provide comprehensive midwifery care including antenatal, intrapartum, and postnatal services.</p>
                
                <h4>Entry Requirements</h4>
                <ul class="requirements-list">
                  <li>Must have passed "O" Level in English, Mathematics, Biology, Chemistry and Physics at least with a pass or D for candidates of the New Lower Secondary curriculum</li>
                  <li>This MUST be obtained at the same sitting</li>
                  <li>"A" Level is an added advantage</li>
                  <li>Attach copies of both O' and A' Level results/certificates</li>
                </ul>
                
                <h4>Course Content</h4>
                <ul class="course-content">
                  <li>Midwifery Foundations</li>
                  <li>Antenatal Care</li>
                  <li>Intrapartum Care</li>
                  <li>Postnatal Care</li>
                  <li>Newborn Care</li>
                  <li>Family Planning</li>
                  <li>High Risk Pregnancy Management</li>
                </ul>
                
                <h4>Clinical Practicum</h4>
                <p>Extensive hands-on training in delivery rooms and maternity wards at partner hospitals, ensuring students gain practical experience in real delivery situations.</p>
                
                <div class="program-actions">
                  <a href="application.php" class="btn-3d btn-green"><span class="shine"></span>Apply Now</a>
                  <a href="contact.php" class="btn-3d btn-blue btn-3d-sm"><span class="shine"></span>Learn More</a>
                </div>
              </div>
            </div>
          </div>

          <!-- Diploma in Nursing - Extension -->
          <div class="col-lg-6 animate-on-scroll animate-delay-3">
            <div class="program-card">
              <div class="program-header">
                <div class="program-icon">
                  <i class="fas fa-user-md"></i>
                </div>
                <div class="program-title">
                  <h3>Diploma in Nursing - Extension</h3>
                  <span class="program-duration">1Â½ Years</span>
                </div>
              </div>
              <div class="program-content">
                <h4>Program Overview</h4>
                <p>This extension program is designed for enrolled nurses who wish to upgrade to diploma level, providing advanced nursing knowledge and leadership skills.</p>
                
                <h4>Entry Requirements</h4>
                <ul class="requirements-list">
                  <li>Must have qualified as an Enrolled Nurse from a recognized Institution</li>
                  <li>Must have a pass slip and a Certificate from the Uganda Nurses and Midwives Examinations Board (UNMEB)</li>
                  <li>Must have a Certificate of Enrolment from the Uganda Nurses and Midwives Council (UNMC)</li>
                  <li>Must have an experience of two (2) years in the field</li>
                </ul>
                
                <h4>Course Content</h4>
                <ul class="course-content">
                  <li>Advanced Nursing Concepts</li>
                  <li>Nursing Leadership and Management</li>
                  <li>Advanced Medical Surgical Nursing</li>
                  <li>Research and Evidence-Based Practice</li>
                  <li>Healthcare Ethics and Law</li>
                  <li>Quality Improvement in Healthcare</li>
                  <li>Teaching and Supervision Skills</li>
                </ul>
                
                <h4>Career Opportunities</h4>
                <p>Graduates can work as senior nurses, nursing officers, nurse managers, and pursue further education to become nurse educators or advanced practice nurses.</p>
                
                <div class="program-actions">
                  <a href="application.php" class="btn-3d btn-green"><span class="shine"></span>Apply Now</a>
                  <a href="contact.php" class="btn-3d btn-blue btn-3d-sm"><span class="shine"></span>Learn More</a>
                </div>
              </div>
            </div>
          </div>

          <!-- Diploma in Midwifery - Extension -->
          <div class="col-lg-6 animate-on-scroll animate-delay-4">
            <div class="program-card">
              <div class="program-header">
                <div class="program-icon">
                  <i class="fas fa-stethoscope"></i>
                </div>
                <div class="program-title">
                  <h3>Diploma in Midwifery - Extension</h3>
                  <span class="program-duration">1Â½ Years</span>
                </div>
              </div>
              <div class="program-content">
                <h4>Program Overview</h4>
                <p>This extension program is designed for enrolled midwives who wish to upgrade to diploma level, providing advanced midwifery skills and specialized knowledge in maternal health.</p>
                
                <h4>Entry Requirements</h4>
                <ul class="requirements-list">
                  <li>Must have qualified as an Enrolled Midwife from a recognized Institution</li>
                  <li>Must have a pass slip and a Certificate from the Uganda Nurses and Midwives Examinations Board (UNMEB)</li>
                  <li>Must have a Certificate of Enrolment from the Uganda Nurses and Midwives Council (UNMC)</li>
                  <li>Must have an experience of two (2) years in the field</li>
                </ul>
                
                <h4>Course Content</h4>
                <ul class="course-content">
                  <li>Advanced Midwifery Practice</li>
                  <li>High Risk Obstetrics</li>
                  <li>Neonatal Intensive Care</li>
                  <li>Gynecological Nursing</li>
                  <li>Midwifery Research</li>
                  <li>Healthcare Management</li>
                  <li>Reproductive Health Policy</li>
                </ul>
                
                <h4>Career Opportunities</h4>
                <p>Graduates can work as senior midwives, maternity ward managers, reproductive health specialists, and pursue roles in healthcare policy and administration.</p>
                
                <div class="program-actions">
                  <a href="application.php" class="btn-3d btn-green"><span class="shine"></span>Apply Now</a>
                  <a href="contact.php" class="btn-3d btn-blue btn-3d-sm"><span class="shine"></span>Learn More</a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Practicum Sites Section -->
    <section class="practicum-section py-4 animate-on-scroll">
      <div class="container">
        <div class="row">
          <div class="col-lg-12 text-center mb-4">
            <span class="tag tag-primary"><i class="fas fa-hospital"></i> Clinical Training</span>
            <h2 class="section-title">Clinical Practicum Sites</h2>
            <div class="section-divider section-divider-center"></div>
            <p class="section-subtitle">Our students gain practical experience at leading healthcare facilities</p>
          </div>
        </div>
        
        <div class="row">
          <div class="col-lg-12">
            <div class="practicum-info">
              <p>Iganga School of Nursing and Midwifery has entered into a Memorandum of Understanding (MOU) with major hospitals for providing our students with hands on practical experience.</p>
              
              <div class="hospitals-grid">
                <div class="hospital-card animate-on-scroll animate-delay-1" style="cursor:pointer">
                  <div class="hospital-icon">
                    <i class="fas fa-hospital"></i>
                  </div>
                  <div class="hospital-info">
                    <h4>Iganga Hospital</h4>
                    <p>Government Hospital â€¢ 3km from school â€¢ 200 bed capacity</p>
                  </div>
                </div>
                
                <div class="hospital-card animate-on-scroll animate-delay-2" style="cursor:pointer">
                  <div class="hospital-icon">
                    <i class="fas fa-hospital"></i>
                  </div>
                  <div class="hospital-info">
                    <h4>Bugiri Hospital</h4>
                    <p>Government Hospital â€¢ 30km from school â€¢ 200 bed capacity</p>
                  </div>
                </div>
                
                <div class="hospital-card animate-on-scroll animate-delay-3" style="cursor:pointer">
                  <div class="hospital-icon">
                    <i class="fas fa-hospital"></i>
                  </div>
                  <div class="hospital-info">
                    <h4>Tororo Hospital</h4>
                    <p>Government Hospital â€¢ 50km from school â€¢ 200 bed capacity</p>
                  </div>
                </div>
                
                <div class="hospital-card animate-on-scroll animate-delay-4" style="cursor:pointer">
                  <div class="hospital-icon">
                    <i class="fas fa-hospital"></i>
                  </div>
                  <div class="hospital-info">
                    <h4>Busolwe Hospital</h4>
                    <p>Government Hospital â€¢ 40km from school â€¢ 200 bed capacity</p>
                  </div>
                </div>
                
                <div class="hospital-card animate-on-scroll animate-delay-5" style="cursor:pointer">
                  <div class="hospital-icon">
                    <i class="fas fa-hospital"></i>
                  </div>
                  <div class="hospital-info">
                    <h4>Masafu Hospital</h4>
                    <p>Government Hospital â€¢ 40km from school â€¢ 200 bed capacity</p>
                  </div>
                </div>
                
                <div class="hospital-card animate-on-scroll animate-delay-1" style="cursor:pointer">
                  <div class="hospital-icon">
                    <i class="fas fa-hospital"></i>
                  </div>
                  <div class="hospital-info">
                    <h4>Mbale Regional Referral Hospital</h4>
                    <p>Government Hospital â€¢ 80km from school â€¢ 300 bed capacity</p>
                  </div>
                </div>
              </div>
              
              <div class="practicum-details animate-on-scroll">
                <h3>Clinical Training Structure</h3>
                <ul class="training-structure">
                  <li>Each semester, students spend 8 weeks at practicum sites</li>
                  <li>Remaining time is dedicated to block study and skills laboratory training</li>
                  <li>Clinical mentors at hospitals provide daily supervision</li>
                  <li>School tutors conduct weekly support supervision</li>
                  <li>Students rotate through all hospitals during their training</li>
                  <li>Performance evaluations are conducted after each placement</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Admission Process Section -->
    <section class="admission-process py-4 animate-on-scroll">
      <div class="container">
        <div class="row">
          <div class="col-lg-12 text-center mb-4">
            <span class="tag tag-primary"><i class="fas fa-clipboard-list"></i> How to Apply</span>
            <h2 class="section-title">Admission Process</h2>
            <div class="section-divider section-divider-center"></div>
            <p class="section-subtitle">Your pathway to joining ISNM</p>
          </div>
        </div>
        
        <div class="row">
          <div class="col-lg-12">
            <div class="process-timeline">
              <div class="timeline-item animate-on-scroll animate-delay-1">
                <div class="timeline-marker">
                  <span>1</span>
                </div>
                <div class="timeline-content">
                  <h4>Application Submission</h4>
                  <p>Complete and submit the online application form with all required documents and application fee of UGX 95,000.</p>
                </div>
              </div>
              
              <div class="timeline-item animate-on-scroll animate-delay-2">
                <div class="timeline-marker">
                  <span>2</span>
                </div>
                <div class="timeline-content">
                  <h4>Application Review</h4>
                  <p>Our admissions committee reviews all applications to ensure candidates meet the minimum requirements.</p>
                </div>
              </div>
              
              <div class="timeline-item animate-on-scroll animate-delay-3">
                <div class="timeline-marker">
                  <span>3</span>
                </div>
                <div class="timeline-content">
                  <h4>Interview</h4>
                  <p>Shortlisted candidates are invited for interviews at the school campus to assess their suitability for the program.</p>
                </div>
              </div>
              
              <div class="timeline-item animate-on-scroll animate-delay-4">
                <div class="timeline-marker">
                  <span>4</span>
                </div>
                <div class="timeline-content">
                  <h4>Admission Offer</h4>
                  <p>Successful candidates receive admission letters and are provided with enrollment instructions.</p>
                </div>
              </div>
              
              <div class="timeline-item animate-on-scroll animate-delay-5">
                <div class="timeline-marker">
                  <span>5</span>
                </div>
                <div class="timeline-content">
                  <h4>Registration</h4>
                  <p>Complete registration process, pay fees, and attend orientation to begin your healthcare education journey.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

  </main>


  <!-- Apply Now & Donate CTA Section -->
  <section class="cta-section py-5 bg-primary text-white animate-on-scroll">
    <div class="container text-center">
      <h2 class="mb-4">Take the Next Step in Your Healthcare Career</h2>
      <p class="lead mb-4">Apply now or support our mission to train healthcare professionals</p>
      <div class="d-flex justify-content-center gap-3 flex-wrap">
        <a href="application.php" class="btn-3d btn-yellow btn-3d-lg px-5">
          <span class="shine"></span><i class="fas fa-paper-plane me-2"></i> Apply Now
        </a>
        <a href="donation.php" class="btn-3d btn-glass btn-3d-lg px-5">
          <span class="shine"></span><i class="fas fa-hand-holding-heart me-2"></i> Support Us
        </a>
      </div>
    </div>
  </section>

  <?php include('shared/_footer.php'); ?>
