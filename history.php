<?php /* FRONTEND-SPA-REDIRECT: legacy PHP frontend preserved below; public users go to React SPA. */
if (!isset($_GET['legacy'])) {
    $script = str_replace('\\','/', $_SERVER['SCRIPT_NAME'] ?? '/index.php');
    $base = rtrim(str_replace('\\','/', dirname($script)), '/');
    $app = ($base === '' || $base === '.') ? '/app/' : $base . '/app/';
    $target = rtrim($app,'/') . '/history';
    header('Location: ' . $target, true, 302);
    exit;
}
?>
<?php include('shared/_header.php');?>

  <main>
    <!-- Hero Page Header -->
    <section class="hero-header hero-header-bg" style="background-image: url('images/diploma-graduates-on-gown-use-it-for-hero.jpg');">
      <div class="decor-shape decor-shape-1"></div>
      <div class="decor-shape decor-shape-2"></div>
      <div class="container">
        <div class="hero-content">
          <div class="hero-text">
            <h1 class="hero-title animate-fade-in">School History</h1>
            <p class="hero-subtitle animate-slide-up">Our Journey of Excellence in Healthcare Education</p>
            <div class="hero-decoration animate-scale-in"></div>
          </div>
        </div>
      </div>
    </section>

    <nav aria-label="breadcrumb" class="container mt-3">
      <ol class="breadcrumb">
        <li class="breadcrumb-item"><a href="index.php"><i class="fas fa-home"></i> Home</a></li>
        <li class="breadcrumb-item active" aria-current="page">History</li>
      </ol>
    </nav>

    <!-- Introduction Section -->
    <section class="history-intro py-5 animate-on-scroll">
      <div class="container">
        <div class="section-header text-center animate-fade-in mb-5">
          <div class="header-icon">
            <i class="fas fa-landmark"></i>
          </div>
          <span class="tag tag-gold"><i class="fas fa-history"></i> Our Story</span>
          <h2 class="section-title">Our Foundation</h2>
          <div class="section-divider section-divider-center"></div>
        </div>
        <div class="row">
          <div class="col-lg-12">
            <div class="intro-content-modern animate-fade-in">
              <p class="intro-text-big">
                Iganga School of Nursing and Midwifery was established in 2009 with a vision to produce world-class healthcare professionals. 
                Starting with just 13 students, we have grown into a premier institution with over 315 students, 
                committed to excellence in nursing and midwifery education.
              </p>
              <div class="key-highlights">
                <div class="highlight-item animate-slide-up animate-on-scroll animate-delay-1" style="animation-delay: 0.2s;">
                  <div class="highlight-icon">
                    <i class="fas fa-calendar-alt"></i>
                  </div>
                  <h4>Founded in 2009</h4>
                  <p>Over 15 years of excellence</p>
                </div>
                <div class="highlight-item animate-slide-up animate-on-scroll animate-delay-2" style="animation-delay: 0.4s;">
                  <div class="highlight-icon">
                    <i class="fas fa-users"></i>
                  </div>
                  <h4>13 to 315 Students</h4>
                  <p>Remarkable growth</p>
                </div>
                <div class="highlight-item animate-slide-up animate-on-scroll animate-delay-3" style="animation-delay: 0.6s;">
                  <div class="highlight-icon">
                    <i class="fas fa-award"></i>
                  </div>
                  <h4>100% Pass Rate</h4>
                  <p>Midwifery excellence</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Timeline Section -->
    <section class="timeline-section py-5 animate-on-scroll">
      <div class="container">
        <div class="section-header text-center">
          <div class="header-icon">
            <i class="fas fa-route"></i>
          </div>
          <span class="tag tag-gold"><i class="fas fa-road"></i> Milestones</span>
          <h2 class="section-title">Our Journey</h2>
          <div class="section-divider section-divider-center"></div>
          <p class="section-subtitle">From humble beginnings to a beacon of healthcare education â€” tracing the milestones that shaped ISNM</p>
        </div>
        <div class="timeline-classic">
          <div class="timeline-entry animate-slide-up animate-on-scroll animate-delay-1" style="animation-delay: 0.1s;">
            <div class="timeline-year-badge">2009</div>
            <div class="timeline-content-card">
              <h3><i class="fas fa-seedling me-2" style="color:#10b981;"></i>Foundation Year</h3>
              <p>ISNM was established with <strong>13 founding students</strong> and a vision to transform healthcare education in Eastern Uganda. The school opened its doors with a handful of dedicated staff and a commitment to excellence.</p>
              <div class="mt-3">
                <span class="badge bg-primary me-1">13 Students</span>
                <span class="badge bg-success me-1">1 Program</span>
                <span class="badge bg-warning text-dark">Founded</span>
              </div>
            </div>
          </div>
          
          <div class="timeline-entry animate-slide-up animate-on-scroll animate-delay-2" style="animation-delay: 0.2s;">
            <div class="timeline-year-badge">2012</div>
            <div class="timeline-content-card">
              <h3><i class="fas fa-expand-arrows-alt me-2" style="color:#2563eb;"></i>First Major Expansion</h3>
              <p>Enrollment grew to over <strong>60 students</strong>. New classrooms were constructed and the first batch of midwifery students graduated with outstanding results, establishing ISNM's reputation for academic excellence.</p>
              <div class="mt-3">
                <span class="badge bg-primary me-1">60+ Students</span>
                <span class="badge bg-info me-1">First Graduates</span>
              </div>
            </div>
          </div>
          
          <div class="timeline-entry animate-slide-up animate-on-scroll animate-delay-3" style="animation-delay: 0.3s;">
            <div class="timeline-year-badge">2015</div>
            <div class="timeline-content-card">
              <h3><i class="fas fa-handshake me-2" style="color:#f59e0b;"></i>Clinical Partnerships</h3>
              <p>Established clinical training partnerships with <strong>7 major hospitals</strong> including Iganga Hospital, Mbale Regional Referral Hospital, and Tororo Hospital, providing students with real-world experience.</p>
              <div class="mt-3">
                <span class="badge bg-primary me-1">7 Hospitals</span>
                <span class="badge bg-success me-1">Clinical Training</span>
              </div>
            </div>
          </div>
          
          <div class="timeline-entry animate-slide-up animate-on-scroll animate-delay-4" style="animation-delay: 0.4s;">
            <div class="timeline-year-badge">2018</div>
            <div class="timeline-content-card">
              <h3><i class="fas fa-trophy me-2" style="color:#ffd700;"></i>Academic Excellence</h3>
              <p>Achieved <strong>100% pass rate</strong> in midwifery and over 85% in nursing state final examinations. The school's reputation attracted students from across the Eastern region and beyond.</p>
              <div class="mt-3">
                <span class="badge bg-success me-1">100% Pass Rate</span>
                <span class="badge bg-warning text-dark me-1">Top Performer</span>
              </div>
            </div>
          </div>
          
          <div class="timeline-entry animate-slide-up animate-on-scroll animate-delay-5" style="animation-delay: 0.5s;">
            <div class="timeline-year-badge">2020</div>
            <div class="timeline-content-card">
              <h3><i class="fas fa-building me-2" style="color:#8b5cf6;"></i>Infrastructure Growth</h3>
              <p>Enrollment surpassed <strong>200 students</strong>. Construction of a multi-purpose hall, additional classrooms, and a girls' hostel began. The school also acquired <strong>12 acres of land</strong> for future expansion.</p>
              <div class="mt-3">
                <span class="badge bg-primary me-1">200+ Students</span>
                <span class="badge bg-info me-1">12 Acres</span>
                <span class="badge bg-secondary me-1">New Facilities</span>
              </div>
            </div>
          </div>
          
          <div class="timeline-entry animate-slide-up animate-on-scroll animate-delay-1" style="animation-delay: 0.6s;">
            <div class="timeline-year-badge">2023</div>
            <div class="timeline-content-card">
              <h3><i class="fas fa-laptop-code me-2" style="color:#06b6d4;"></i>Digital Transformation</h3>
              <p>Commissioned a modern <strong>computer laboratory with 60 computers</strong>, implemented digital learning management systems, and upgraded the library with current medical texts and research databases.</p>
              <div class="mt-3">
                <span class="badge bg-primary me-1">60 Computers</span>
                <span class="badge bg-success me-1">Digital Learning</span>
              </div>
            </div>
          </div>
          
          <div class="timeline-entry animate-slide-up animate-on-scroll animate-delay-2" style="animation-delay: 0.7s;">
            <div class="timeline-year-badge">2025</div>
            <div class="timeline-content-card">
              <h3><i class="fas fa-gem me-2" style="color:#ec4899;"></i>Present Day</h3>
              <p>ISNM now serves <strong>315+ students</strong> with a comprehensive range of nursing and midwifery programs. State-of-the-art skills laboratories, dedicated faculty, and a growing campus continue to elevate the standard of healthcare education.</p>
              <div class="mt-3">
                <span class="badge bg-primary me-1">315+ Students</span>
                <span class="badge bg-info me-1">Multiple Programs</span>
                <span class="badge bg-success me-1">Skills Labs</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Achievements Section -->
    <section class="achievements-section py-5 animate-on-scroll">
      <div class="container">
        <div class="section-header text-center">
          <div class="header-icon">
            <i class="fas fa-trophy"></i>
          </div>
          <span class="tag tag-gold"><i class="fas fa-trophy"></i> Achievements</span>
          <h2 class="section-title">Our Achievements</h2>
          <div class="section-divider section-divider-center"></div>
        </div>
        <div class="achievements-grid">
          <div class="achievement-card animate-fade-in animate-on-scroll animate-delay-1" style="animation-delay: 0.1s; cursor:pointer;">
            <div class="achievement-icon">
              <i class="fas fa-trophy"></i>
            </div>
            <h3>Academic Excellence</h3>
            <p>100% pass rate in midwifery and over 85% in nursing in all state final examinations</p>
          </div>
          
          <div class="achievement-card animate-fade-in animate-on-scroll animate-delay-2" style="animation-delay: 0.2s; cursor:pointer;">
            <div class="achievement-icon">
              <i class="fas fa-building"></i>
            </div>
            <h3>Infrastructure Development</h3>
            <p>Multi purpose hall, computer lab, 6 classrooms, girls' hostel, and modern facilities</p>
          </div>
          
          <div class="achievement-card animate-fade-in animate-on-scroll animate-delay-3" style="animation-delay: 0.3s; cursor:pointer;">
            <div class="achievement-icon">
              <i class="fas fa-bus"></i>
            </div>
            <h3>Transportation</h3>
            <p>Two coaster buses for student transportation to clinical sites and school functions</p>
          </div>
          
          <div class="achievement-card animate-fade-in animate-on-scroll animate-delay-4" style="animation-delay: 0.4s; cursor:pointer;">
            <div class="achievement-icon">
              <i class="fas fa-hospital"></i>
            </div>
            <h3>Clinical Partnerships</h3>
            <p>Partnerships with 7 major hospitals including Iganga, Mbale Regional, and Tororo hospitals</p>
          </div>
          
          <div class="achievement-card animate-fade-in animate-on-scroll animate-delay-5" style="animation-delay: 0.5s; cursor:pointer;">
            <div class="achievement-icon">
              <i class="fas fa-graduation-cap"></i>
            </div>
            <h3>Staff Development</h3>
            <p>Sponsored 4 staff members for Medical Education at Health Tutors' College , Mulage</p>
          </div>
          
          <div class="achievement-card animate-fade-in animate-on-scroll animate-delay-1" style="animation-delay: 0.6s; cursor:pointer;">
            <div class="achievement-icon">
              <i class="fas fa-landmark"></i>
            </div>
            <h3>Land Acquisition</h3>
            <p>Acquired over 12 acres of registered/leased land for future development</p>
          </div>
        </div>
      </div>
    </section>

    <!-- Leadership Section -->
    <section class="leadership-section py-5 animate-on-scroll">
      <div class="container">
        <div class="section-header text-center">
          <div class="header-icon">
            <i class="fas fa-user-tie"></i>
          </div>
          <span class="tag tag-gold"><i class="fas fa-crown"></i> Leadership</span>
          <h2 class="section-title">Leadership Through the Years</h2>
          <div class="section-divider section-divider-center"></div>
        </div>
        <div class="leadership-content">
          <div class="current-leadership content-section animate-fade-in animate-on-scroll animate-delay-1">
            <div class="leadership-header">
              <div class="leadership-icon">
                <i class="fas fa-crown"></i>
              </div>
            </div>
            <div class="leader-profile">
              <div class="leader-avatar">
                <img src="images/principal-old-and-current.JPG" alt="Sr. Joyce C. Zirabamuzale">
              </div>
              <div class="leader-info">
                <h4>Sr. Joyce C. Zirabamuzale</h4>
                <p class="leader-title">Former Principal of the School</p>
                <p class="leader-description">Joined ISNM when it had only <strong>180 students</strong>. Through tireless dedication, she grew the student body to over <strong>1,400 students</strong> before stepping down. Her legacy continues to inspire.</p>
              </div>
            </div>
          </div>
          
          <div class="leadership-philosophy content-section animate-slide-up animate-on-scroll animate-delay-2" style="animation-delay: 0.3s;">
            <div class="philosophy-header">
              <div class="philosophy-icon">
                <i class="fas fa-lightbulb"></i>
              </div>
              <h3>Leadership Philosophy</h3>
            </div>
            <p class="philosophy-text">Our leadership team is committed to maintaining high standards of education, ensuring student welfare, 
            and fostering an environment that produces competent healthcare professionals. We believe in servant leadership â€” leading by example, 
            empowering both staff and students to reach their full potential. Through transparent governance, continuous professional development, 
            and a culture of mutual respect, we create a nurturing academic community where excellence thrives. Every decision is guided by our 
            core values of integrity, compassion, innovation, and a steadfast dedication to improving healthcare outcomes in Uganda and beyond.</p>
          </div>
        </div>
      </div>
    </section>

    <!-- Future Vision Section -->
    <section class="future-section py-5 animate-on-scroll">
      <div class="container">
        <div class="section-header text-center">
          <div class="header-icon">
            <i class="fas fa-rocket"></i>
          </div>
          <span class="tag tag-gold"><i class="fas fa-rocket"></i> Vision</span>
          <h2 class="section-title">Future Vision</h2>
          <div class="section-divider section-divider-center"></div>
        </div>
        <div class="future-content">
          <div class="future-plans animate-fade-in animate-on-scroll animate-delay-1">
            <div class="plan-header">
              <div class="plan-icon">
                <i class="fas fa-bullseye"></i>
              </div>
              <h3>Short Term Goals</h3>
            </div>
            <ul class="plans-list">
              <li>Mobilize more resources from within and without</li>
              <li>Improve working conditions for teaching and non-teaching staff</li>
              <li>Construct administration block, classroom block, boys' hostel</li>
              <li>Procure more reference books for the library</li>
              <li>Continue supporting clinical instructors for Tutors' Training</li>
            </ul>
          </div>
          
          <div class="future-plans animate-slide-up animate-on-scroll animate-delay-2" style="animation-delay: 0.3s;">
            <div class="plan-header">
              <div class="plan-icon">
                <i class="fas fa-eye"></i>
              </div>
              <h3>Long Term Goals</h3>
            </div>
            <ul class="plans-list">
              <li>Establish a fully registered Computer Laboratory</li>
              <li>Improve institutional capacity through specialized departments</li>
              <li>Twinning with other schools for academic exchange</li>
              <li>Construct a hospital for community and student practicum</li>
              <li>Appeal for government support through delegated funds</li>
            </ul>
          </div>
        </div>
      </div>
    </section>

    <!-- Impact Section -->
    <section class="impact-section py-5 animate-on-scroll">
      <div class="container">
        <div class="section-header text-center">
          <div class="header-icon">
            <i class="fas fa-chart-line"></i>
          </div>
          <span class="tag tag-gold"><i class="fas fa-chart-line"></i> Impact</span>
          <h2 class="section-title">Our Impact</h2>
          <div class="section-divider section-divider-center"></div>
        </div>
        <div class="impact-stats">
          <div class="stat-item animate-scale-in animate-on-scroll animate-delay-1" style="animation-delay: 0.1s; cursor:pointer;">
            <div class="stat-icon">
              <i class="fas fa-user-graduate"></i>
            </div>
            <div class="stat-number" data-target="1000" data-suffix="+">0</div>
            <div class="stat-label">Graduates</div>
          </div>
          <div class="stat-item animate-scale-in animate-on-scroll animate-delay-2" style="animation-delay: 0.2s; cursor:pointer;">
            <div class="stat-icon">
              <i class="fas fa-hospital"></i>
            </div>
            <div class="stat-number" data-target="7" data-suffix="">0</div>
            <div class="stat-label">Hospital Partners</div>
          </div>
          <div class="stat-item animate-scale-in animate-on-scroll animate-delay-3" style="animation-delay: 0.3s; cursor:pointer;">
            <div class="stat-icon">
              <i class="fas fa-calendar-check"></i>
            </div>
            <div class="stat-number" data-target="15" data-suffix="+">0</div>
            <div class="stat-label">Years of Excellence</div>
          </div>
          <div class="stat-item animate-scale-in animate-on-scroll animate-delay-4" style="animation-delay: 0.4s; cursor:pointer;">
            <div class="stat-icon">
              <i class="fas fa-percentage"></i>
            </div>
            <div class="stat-number" data-target="100" data-suffix="%">0</div>
            <div class="stat-label">Midwifery Pass Rate</div>
          </div>
        </div>
      </div>
    </section>

    <!-- Apply Now & Donate CTA Section -->
    <section class="cta-section py-5 bg-primary text-white animate-on-scroll">
      <div class="container text-center">
        <h2 class="mb-4">Be Part of Our Legacy</h2>
        <p class="lead mb-4">Join thousands of successful healthcare professionals who started their careers at ISNM</p>
        <div class="d-flex justify-content-center gap-3 flex-wrap">
          <a href="application.php" class="btn-3d btn-yellow btn-3d-lg cta-pulse">
            <i class="fas fa-paper-plane me-2"></i> Apply Now
          </a>
          <a href="donation.php" class="btn-3d btn-glass btn-3d-lg">
            <i class="fas fa-hand-holding-heart me-2"></i> Support Our Mission
          </a>
        </div>
      </div>
    </section>

  </main>

<script>
    function animateCounter() {
      const counters = document.querySelectorAll('.stat-number');
      
      counters.forEach(counter => {
        const target = parseInt(counter.getAttribute('data-target'));
        const suffix = counter.getAttribute('data-suffix') || '';
        const duration = 2000;
        const step = target / (duration / 16);
        let current = 0;
        
        const updateCounter = () => {
          current += step;
          if (current < target) {
            counter.textContent = Math.ceil(current);
            requestAnimationFrame(updateCounter);
          } else {
            counter.textContent = target + suffix;
          }
        };
        
        const observer = new IntersectionObserver((entries) => {
          entries.forEach(entry => {
            if (entry.isIntersecting) {
              updateCounter();
              observer.unobserve(entry.target);
            }
          });
        });
        
        observer.observe(counter);
      });
    }

    document.addEventListener('DOMContentLoaded', function() {
      animateCounter();
    });
</script>

<?php include('shared/_footer.php');?>
